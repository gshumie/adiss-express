"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { AdminPanelView } from "@/components/AdminPanelView";
import { CartSheet } from "@/components/CartSheet";
import { CheckoutModal } from "@/components/CheckoutModal";
import { MyOrdersView } from "@/components/MyOrdersView";
import { Navbar } from "@/components/Navbar";
import { OrderReceiptModal } from "@/components/OrderReceiptModal";
import { Storefront } from "@/components/Storefront";
import { UserAuthModal } from "@/components/UserAuthModal";
import {
  clearLastCustomerFromStorage,
  clearOrdersFromStorage,
  loadCartFromStorage,
  loadOrdersFromStorage,
  saveCartToStorage,
  saveOrdersToStorage,
  upsertOrderInStorage,
} from "@/lib/storage";
import {
  AppView,
  AuthUser,
  CartItem,
  CatalogItem,
  Order,
  OrderStatus,
} from "@/types/delivery";

export default function Home() {
  const [activeView, setActiveView] = useState<AppView>("store");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [hasHydrated, setHasHydrated] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<
    boolean | null
  >(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [hasCheckedInitialAuth, setHasCheckedInitialAuth] = useState(false);
  const hasCheckedInitialAuthRef = useRef(false);

  const checkUserSession = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      if (!response.ok) {
        setCurrentUser(null);
        return null;
      }
      const data = (await response.json()) as { user?: AuthUser | null };
      const user = data.user ?? null;
      setCurrentUser(user);
      return user;
    } catch {
      setCurrentUser(null);
      return null;
    }
  }, []);

  const checkAdminAuth = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/auth", { cache: "no-store" });
      if (!response.ok) {
        setIsAdminAuthenticated(false);
        return;
      }
      const data = (await response.json()) as { authenticated?: boolean };
      setIsAdminAuthenticated(Boolean(data.authenticated));
    } catch {
      setIsAdminAuthenticated(false);
    }
  }, []);

  const syncOrdersFromApi = useCallback(async (mineOnly = false) => {
    setIsLoadingOrders(true);
    try {
      const url = mineOnly ? "/api/orders?mine=true" : "/api/orders";
      const response = await fetch(url, { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { orders?: Order[] };
      if (!Array.isArray(data.orders)) return;

      // Use PostgreSQL (/api/orders) as the authoritative source of truth
      const sorted = [...data.orders].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setOrders(sorted);
      saveOrdersToStorage(sorted);
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    setCart(loadCartFromStorage());
    setOrders(loadOrdersFromStorage());
    setHasHydrated(true);
    void checkUserSession().then((user) => {
      if (!hasCheckedInitialAuthRef.current) {
        hasCheckedInitialAuthRef.current = true;
        setHasCheckedInitialAuth(true);
        if (!user) {
          setIsAuthModalOpen(true);
        }
      }
      void syncOrdersFromApi(Boolean(user) && activeView === "orders");
    });
    void checkAdminAuth();
  }, [syncOrdersFromApi, checkAdminAuth, checkUserSession, activeView]);

  useEffect(() => {
    if (activeView === "orders") {
      void syncOrdersFromApi(Boolean(currentUser));
    } else if (activeView === "admin") {
      void syncOrdersFromApi(false);
      void checkAdminAuth();
    }
  }, [activeView, currentUser, syncOrdersFromApi, checkAdminAuth]);

  useEffect(() => {
    if (hasHydrated) {
      saveCartToStorage(cart);
    }
  }, [cart, hasHydrated]);

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0),
    [cart]
  );

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status !== "Delivered").length,
    [orders]
  );

  function handleAddToCart(item: CatalogItem) {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.item.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [...prev, { item, quantity: 1 }];
    });
  }

  function handleUpdateQuantity(itemId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) =>
          c.item.id === itemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  }

  function handleRemoveItem(itemId: string) {
    setCart((prev) => prev.filter((c) => c.item.id !== itemId));
  }

  function handleClearCart() {
    setCart([]);
  }

  function handleOrderCreated(order: Order) {
    const updatedOrders = upsertOrderInStorage(order);
    setOrders(updatedOrders);
    setCart([]);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setReceiptOrder(order);
  }

  async function handleUpdateOrderStatus(
    orderId: string,
    nextStatus: OrderStatus
  ) {
    const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });

    if (response.status === 401) {
      setIsAdminAuthenticated(false);
      return;
    }

    if (response.ok) {
      const data = (await response.json()) as { order?: Order };
      if (data.order) {
        const updatedOrders = upsertOrderInStorage(data.order);
        setOrders(updatedOrders);
        return;
      }
    }
  }

  async function handleClearAllOrders() {
    const response = await fetch("/api/orders", { method: "DELETE" });
    if (response.status === 401) {
      setIsAdminAuthenticated(false);
      return;
    }
    if (response.ok) {
      clearOrdersFromStorage();
      setOrders([]);
      setReceiptOrder(null);
    }
  }

  async function handleAdminLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setIsAdminAuthenticated(false);
  }

  async function handleUserSignOut() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      clearLastCustomerFromStorage();
      clearOrdersFromStorage();
      setCurrentUser(null);
      setOrders([]);
      setIsAuthModalOpen(true);
    }
  }

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-slate-50 pb-20 md:pb-10">
      <Navbar
        activeView={activeView}
        onSelectView={setActiveView}
        cartCount={cartCount}
        cartSubtotal={cartSubtotal}
        onOpenCart={() => setIsCartOpen(true)}
        pendingOrdersCount={pendingOrdersCount}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onSignOut={handleUserSignOut}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-7">
        {activeView === "store" && (
          <Storefront
            cart={cart}
            onAddToCart={handleAddToCart}
            onUpdateQuantity={handleUpdateQuantity}
          />
        )}

        {activeView === "orders" && (
          <MyOrdersView
            orders={orders}
            isLoading={isLoadingOrders}
            onRefresh={() => syncOrdersFromApi(Boolean(currentUser))}
            onBackToStore={() => setActiveView("store")}
          />
        )}

        {activeView === "admin" &&
          (isAdminAuthenticated === null ? (
            <div className="py-16 text-center text-sm font-semibold text-slate-500">
              Checking admin session...
            </div>
          ) : isAdminAuthenticated ? (
            <AdminPanelView
              orders={orders}
              isLoading={isLoadingOrders}
              onRefresh={syncOrdersFromApi}
              onUpdateStatus={handleUpdateOrderStatus}
              onClearAllOrders={handleClearAllOrders}
              onLogout={handleAdminLogout}
            />
          ) : (
            <AdminLoginForm
              onSuccess={() => {
                setIsAdminAuthenticated(true);
                void syncOrdersFromApi();
              }}
            />
          ))}
      </main>

      <CartSheet
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        onOrderCreated={handleOrderCreated}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthModalOpen(true)}
      />

      <UserAuthModal
        isOpen={isAuthModalOpen || (hasCheckedInitialAuth && !currentUser)}
        allowDismiss={Boolean(currentUser)}
        onClose={() => {
          if (currentUser) {
            setIsAuthModalOpen(false);
          }
        }}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
          setIsAuthModalOpen(false);
          void syncOrdersFromApi(activeView === "orders");
        }}
      />

      <OrderReceiptModal
        order={receiptOrder}
        onClose={() => setReceiptOrder(null)}
        onViewMyOrders={() => {
          setReceiptOrder(null);
          setActiveView("orders");
        }}
      />
    </div>
  );
}
