import { Prisma, Order as PrismaOrder } from "@prisma/client";
import { CATALOG_ITEMS, DELIVERY_ZONES, ORDER_STATUSES } from "@/data/catalog";
import { prisma } from "@/lib/prisma";
import {
  CreateOrderPayload,
  DeliveryZoneId,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
} from "@/types/delivery";

function toOrderDto(record: PrismaOrder): Order {
  const items = Array.isArray(record.items)
    ? (record.items as unknown as OrderItem[])
    : [];

  return {
    id: record.id,
    userId: record.userId,
    customerName: record.customerName,
    phoneNumber: record.phone,
    zoneId: record.zoneId as DeliveryZoneId,
    zoneName: record.zoneName,
    address: record.address,
    paymentMethod: record.paymentMethod as PaymentMethod,
    payerPhone: record.payerPhone,
    paymentReference: record.paymentReference,
    notes: record.notes,
    items,
    subtotal: record.subtotal,
    deliveryFee: record.deliveryFee,
    total: record.total,
    status: record.status as OrderStatus,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

function parseOrderNumber(id: string): number {
  const match = /^ORD-(\d+)$/i.exec(id.trim());
  return match ? Number.parseInt(match[1], 10) : 0;
}

export async function listOrders(filters?: {
  id?: string | null;
  phone?: string | null;
  status?: string | null;
  userId?: string | null;
  userPhone?: string | null;
}): Promise<Order[]> {
  const where: Prisma.OrderWhereInput = {};

  if (filters?.id?.trim()) {
    where.id = { contains: filters.id.trim(), mode: "insensitive" };
  }

  if (filters?.status && filters.status !== "All") {
    where.status = filters.status;
  }

  const records = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  let orders = records.map(toOrderDto);

  if (filters?.userId) {
    const userDigits = (filters.userPhone ?? "").replace(/\D/g, "");
    orders = orders.filter((order) => {
      if (order.userId === filters.userId) return true;
      if (userDigits.length >= 9) {
        return order.phoneNumber.replace(/\D/g, "").endsWith(userDigits.slice(-9));
      }
      return false;
    });
  }

  if (filters?.phone) {
    const digits = filters.phone.replace(/\D/g, "");
    if (digits.length > 0) {
      orders = orders.filter((order) =>
        order.phoneNumber.replace(/\D/g, "").includes(digits)
      );
    }
  }

  return orders;
}

export async function getOrderById(id: string): Promise<Order | null> {
  const record = await prisma.order.findFirst({
    where: { id: { equals: id.trim(), mode: "insensitive" } },
  });
  return record ? toOrderDto(record) : null;
}

export async function createOrder(payload: CreateOrderPayload): Promise<Order> {
  const zone = DELIVERY_ZONES.find((z) => z.id === payload.zoneId);
  if (!zone) {
    throw new Error("Invalid delivery zone selected.");
  }

  if (!payload.items || payload.items.length === 0) {
    throw new Error("Order must contain at least one item.");
  }

  // Reconcile item prices against catalog when available to prevent client tampering
  const verifiedItems: OrderItem[] = payload.items.map((item) => {
    const catalogMatch = CATALOG_ITEMS.find((c) => c.id === item.id);
    const unitPrice = catalogMatch ? catalogMatch.price : item.price;
    const quantity = Math.max(1, Math.floor(item.quantity));
    return {
      id: item.id,
      title: catalogMatch ? catalogMatch.title : item.title,
      category: catalogMatch ? catalogMatch.category : item.category,
      price: unitPrice,
      quantity,
    };
  });

  const subtotal = verifiedItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const deliveryFee = zone.fee;
  const total = subtotal + deliveryFee;

  const created = await prisma.$transaction(async (tx) => {
    const existingIds = await tx.order.findMany({
      select: { id: true },
    });

    const maxNumber = existingIds.reduce((max, row) => {
      const n = parseOrderNumber(row.id);
      return n > max ? n : max;
    }, 1000);

    const nextId = `ORD-${maxNumber + 1}`;

    const createdOrder = await tx.order.create({
      data: {
        id: nextId,
        userId: payload.userId ?? null,
        customerName: payload.customerName.trim(),
        phone: payload.phoneNumber.trim(),
        zoneId: zone.id,
        zoneName: zone.name,
        deliveryFee,
        address: payload.address.trim(),
        paymentMethod: payload.paymentMethod,
        payerPhone: payload.payerPhone?.trim() || null,
        paymentReference: payload.paymentReference?.trim() || null,
        notes: (payload.notes ?? "").trim(),
        items: verifiedItems as unknown as Prisma.InputJsonValue,
        subtotal,
        total,
        status: "Pending",
      },
    });

    if (payload.userId) {
      await tx.user.update({
        where: { id: payload.userId },
        data: {
          defaultZone: zone.id,
          defaultAddress: payload.address.trim(),
        },
      });
    }

    return createdOrder;
  });

  return toOrderDto(created);
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  if (!ORDER_STATUSES.includes(status)) {
    throw new Error(`Invalid order status: ${status}`);
  }

  const existing = await prisma.order.findFirst({
    where: { id: { equals: id.trim(), mode: "insensitive" } },
    select: { id: true },
  });

  if (!existing) {
    return null;
  }

  const updated = await prisma.order.update({
    where: { id: existing.id },
    data: { status },
  });

  return toOrderDto(updated);
}

export async function clearOrders(): Promise<void> {
  await prisma.order.deleteMany();
}
