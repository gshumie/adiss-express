export type ItemCategory =
  | "Food"
  | "Groceries"
  | "Essentials"
  | "Electronics"
  | "Fashion"
  | "Home & Living";
export type CategoryFilter = "All" | ItemCategory;

export interface CatalogItem {
  id: string;
  title: string;
  description: string;
  price: number;
  category: ItemCategory;
  eta: string;
  badge?: string;
  unit?: string;
}

export interface CartItem {
  item: CatalogItem;
  quantity: number;
}

export type DeliveryZoneId = "zone-a" | "zone-b" | "zone-c";

export interface DeliveryZone {
  id: DeliveryZoneId;
  name: string;
  areas: string;
  fee: number;
  eta: string;
}

export type PaymentMethod = "Cash on Delivery" | "Telebirr" | "Bank Transfer";

export type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Preparing"
  | "Out for Delivery"
  | "Delivered";

export interface OrderItem {
  id: string;
  title: string;
  category: ItemCategory;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId?: string | null;
  customerName: string;
  phoneNumber: string;
  zoneId: DeliveryZoneId;
  zoneName: string;
  address: string;
  paymentMethod: PaymentMethod;
  payerPhone?: string | null;
  paymentReference?: string | null;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderPayload {
  userId?: string | null;
  customerName: string;
  phoneNumber: string;
  zoneId: DeliveryZoneId;
  address: string;
  paymentMethod: PaymentMethod;
  payerPhone?: string;
  paymentReference?: string;
  notes?: string;
  items: OrderItem[];
}

export type AppView = "store" | "orders" | "admin";

export interface AuthUser {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  defaultZone: DeliveryZoneId | null;
  defaultAddress: string | null;
}
