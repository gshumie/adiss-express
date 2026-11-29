import { CartItem, Order } from "@/types/delivery";

const CART_STORAGE_KEY = "addis_express_cart_v1";
const ORDERS_STORAGE_KEY = "addis_express_orders_v2";

export function loadCartFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCartToStorage(cart: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadOrdersFromStorage(): Order[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOrdersToStorage(orders: Order[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors
  }
}

export function upsertOrderInStorage(order: Order): Order[] {
  const existing = loadOrdersFromStorage();
  const filtered = existing.filter((o) => o.id !== order.id);
  const next = [order, ...filtered].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  saveOrdersToStorage(next);
  return next;
}

export function clearOrdersFromStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(ORDERS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
