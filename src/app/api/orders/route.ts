import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { sendOrderNotifications } from "@/lib/notifications";
import { clearOrders, createOrder, listOrders } from "@/lib/order-store";
import { getAuthenticatedUser } from "@/lib/user-auth";
import { CreateOrderPayload } from "@/types/delivery";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const phone = searchParams.get("phone");
    const status = searchParams.get("status");
    const mine = searchParams.get("mine");

    if (mine === "true") {
      const user = await getAuthenticatedUser(request);
      if (!user) {
        return NextResponse.json({ orders: [] }, { status: 200 });
      }
      const orders = await listOrders({
        id,
        phone,
        status,
        userId: user.id,
        userPhone: user.phone,
      });
      return NextResponse.json({ orders }, { status: 200 });
    }

    const orders = await listOrders({ id, phone, status });
    return NextResponse.json({ orders }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load orders.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<CreateOrderPayload>;

    if (!body.customerName?.trim()) {
      return NextResponse.json(
        { error: "Customer name is required." },
        { status: 400 }
      );
    }
    if (!body.phoneNumber?.trim()) {
      return NextResponse.json(
        { error: "Phone number is required." },
        { status: 400 }
      );
    }
    if (!body.zoneId) {
      return NextResponse.json(
        { error: "Delivery area / zone is required." },
        { status: 400 }
      );
    }
    if (!body.address?.trim()) {
      return NextResponse.json(
        { error: "Exact address or landmark is required." },
        { status: 400 }
      );
    }
    if (!body.paymentMethod) {
      return NextResponse.json(
        { error: "Payment method is required." },
        { status: 400 }
      );
    }
    if (body.paymentMethod === "Telebirr") {
      const normalizedPayer = (body.payerPhone ?? "").replace(/[\s\-()]/g, "");
      if (!/^(\+?251|0)(9|7)\d{8}$/.test(normalizedPayer)) {
        return NextResponse.json(
          { error: "A valid Ethiopian Telebirr phone number is required." },
          { status: 400 }
        );
      }
      if (!body.paymentReference?.trim()) {
        return NextResponse.json(
          { error: "Telebirr Transaction Reference / Receipt ID is required." },
          { status: 400 }
        );
      }
    }
    if (body.paymentMethod === "Bank Transfer" && !body.paymentReference?.trim()) {
      return NextResponse.json(
        { error: "Bank Reference / Transaction ID is required." },
        { status: 400 }
      );
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: "Cart cannot be empty." },
        { status: 400 }
      );
    }

    const authUser = await getAuthenticatedUser(request);

    const order = await createOrder({
      userId: authUser?.id ?? null,
      customerName: body.customerName,
      phoneNumber: body.phoneNumber,
      zoneId: body.zoneId,
      address: body.address,
      paymentMethod: body.paymentMethod,
      payerPhone: body.payerPhone,
      paymentReference: body.paymentReference,
      notes: body.notes ?? "",
      items: body.items,
    });

    await sendOrderNotifications(order);

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create order.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!(await isAdminAuthenticated(request))) {
      return NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      );
    }
    await clearOrders();
    return NextResponse.json({ orders: [] }, { status: 200 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to clear orders.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
