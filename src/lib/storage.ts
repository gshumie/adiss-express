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

const LAST_CUSTOMER_KEY = "addis_express_last_customer_v1";

export interface LastCustomerDetails {
  name: string;
  phone: string;
}

export function loadLastCustomerFromStorage(): LastCustomerDetails | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_CUSTOMER_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LastCustomerDetails>;
    if (!parsed.name && !parsed.phone) return null;
    return {
      name: parsed.name ?? "",
      phone: parsed.phone ?? "",
    };
  } catch {
    return null;
  }
}

export function saveLastCustomerToStorage(details: LastCustomerDetails): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_CUSTOMER_KEY, JSON.stringify(details));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearLastCustomerFromStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LAST_CUSTOMER_KEY);
  } catch {
    // Ignore storage errors
  }
}
