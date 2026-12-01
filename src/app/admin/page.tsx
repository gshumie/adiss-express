"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AdminLoginForm } from "@/components/AdminLoginForm";
import { AdminPanelView } from "@/components/AdminPanelView";
import {
  clearOrdersFromStorage,
  saveOrdersToStorage,
  upsertOrderInStorage,
} from "@/lib/storage";
import { Order, OrderStatus } from "@/types/delivery";
import { ArrowLeft, Zap } from "lucide-react";

export default function AdminPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  const syncOrdersFromApi = useCallback(async () => {
    setIsLoadingOrders(true);
    try {
      const response = await fetch("/api/orders", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { orders?: Order[] };
      if (!Array.isArray(data.orders)) return;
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

  const checkAuth = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/auth", { cache: "no-store" });
      if (!response.ok) {
        setIsAuthenticated(false);
        return;
      }
      const data = (await response.json()) as { authenticated?: boolean };
      const authed = Boolean(data.authenticated);
      setIsAuthenticated(authed);
      if (authed) {
        void syncOrdersFromApi();
      }
    } catch {
      setIsAuthenticated(false);
    }
  }, [syncOrdersFromApi]);

  useEffect(() => {
    void checkAuth();
  }, [checkAuth]);

  async function handleUpdateStatus(orderId: string, nextStatus: OrderStatus) {
    const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });

    if (response.status === 401) {
      setIsAuthenticated(false);
      return;
    }

    if (response.ok) {
      const data = (await response.json()) as { order?: Order };
      if (data.order) {
        setOrders(upsertOrderInStorage(data.order));
      }
    }
  }

  async function handleClearAllOrders() {
    const response = await fetch("/api/orders", { method: "DELETE" });
    if (response.status === 401) {
      setIsAuthenticated(false);
      return;
    }
    if (response.ok) {
      clearOrdersFromStorage();
      setOrders([]);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setIsAuthenticated(false);
  }

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-hidden bg-slate-50">
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-emerald-400 shadow-sm">
              <Zap className="h-5 w-5 fill-current" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-slate-950 sm:text-lg">
                AddisExpress
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                Admin Operations
              </div>
            </div>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100 sm:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Store
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {isAuthenticated === null ? (
          <div className="py-16 text-center text-sm font-semibold text-slate-500">
            Checking admin session...
          </div>
        ) : isAuthenticated ? (
          <AdminPanelView
            orders={orders}
            isLoading={isLoadingOrders}
            onRefresh={syncOrdersFromApi}
            onUpdateStatus={handleUpdateStatus}
            onClearAllOrders={handleClearAllOrders}
            onLogout={handleLogout}
          />
        ) : (
          <AdminLoginForm
            onSuccess={() => {
              setIsAuthenticated(true);
              void syncOrdersFromApi();
            }}
          />
        )}
      </main>
    </div>
  );
}
