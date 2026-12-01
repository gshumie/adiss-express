"use client";

import { useMemo, useState } from "react";
import { ORDER_STATUSES } from "@/data/catalog";
import { formatETB, formatOrderTime } from "@/lib/format";
import { Order, OrderStatus } from "@/types/delivery";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShieldCheck,
  Trash2,
  TrendingUp,
} from "lucide-react";

interface AdminPanelViewProps {
  orders: Order[];
  isLoading: boolean;
  onRefresh: () => void;
  onUpdateStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  onClearAllOrders: () => Promise<void>;
  onLogout?: () => Promise<void>;
}

const STATUS_BADGE: Record<OrderStatus, string> = {
  Pending: "bg-amber-100 text-amber-900 border-amber-200",
  Confirmed: "bg-sky-100 text-sky-900 border-sky-200",
  Preparing: "bg-indigo-100 text-indigo-900 border-indigo-200",
  "Out for Delivery": "bg-purple-100 text-purple-900 border-purple-200",
  Delivered: "bg-emerald-100 text-emerald-900 border-emerald-200",
};

export function AdminPanelView({
  orders,
  isLoading,
  onRefresh,
  onUpdateStatus,
  onClearAllOrders,
  onLogout,
}: AdminPanelViewProps) {
  const [statusFilter, setStatusFilter] = useState<"All" | OrderStatus>("All");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [isClearing, setIsClearing] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const activeOrders = orders.filter((o) => o.status !== "Delivered").length;
    const deliveredOrders = orders.filter(
      (o) => o.status === "Delivered"
    ).length;
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
    return { totalOrders, activeOrders, deliveredOrders, totalRevenue };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "All") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  async function handleStatusChange(orderId: string, nextStatus: OrderStatus) {
    setUpdatingId(orderId);
    try {
      await onUpdateStatus(orderId, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleClearAll() {
    setIsClearing(true);
    try {
      await onClearAllOrders();
      setStatusFilter("All");
    } finally {
      setIsClearing(false);
    }
  }

  async function handleLogout() {
    if (!onLogout) return;
    setIsLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  function getNextStatus(current: OrderStatus): OrderStatus | null {
    const idx = ORDER_STATUSES.indexOf(current);
    if (idx === -1 || idx >= ORDER_STATUSES.length - 1) return null;
    return ORDER_STATUSES[idx + 1];
  }

  return (
    <div className="w-full max-w-full space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-emerald-400">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">
              Vendor &amp; Dispatch Operations
            </h1>
            <p className="text-sm text-slate-600">
              Manage incoming orders, filter by status, and dispatch riders.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading || isClearing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-xs transition hover:bg-slate-100 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Sync Orders
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            disabled={isClearing || orders.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-bold text-rose-700 shadow-xs transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            {isClearing ? "Clearing..." : "Reset / Clear All Orders"}
          </button>
          {onLogout && (
            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              {isLoggingOut ? "Signing out..." : "Logout"}
            </button>
          )}
        </div>
      </div>

      {/* Metrics Grid */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-500">
            <span>Total Orders</span>
            <Package className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-slate-950">
            {stats.totalOrders}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-amber-700">
            <span>Active</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-slate-950">
            {stats.activeOrders}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-emerald-700">
            <span>Delivered</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold text-slate-950">
            {stats.deliveredOrders}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-950 p-4 text-white shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-emerald-400">
            <span>Gross Volume</span>
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-2xl font-extrabold">
            {formatETB(stats.totalRevenue)}
          </div>
        </div>
      </section>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(["All", ...ORDER_STATUSES] as const).map((status) => {
          const isSelected = statusFilter === status;
          const count =
            status === "All"
              ? orders.length
              : orders.filter((o) => o.status === status).length;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold transition ${
                isSelected
                  ? "bg-slate-950 text-white shadow-sm"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span>{status}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  isSelected
                    ? "bg-white/20 text-white"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Incoming Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            No orders in &ldquo;{statusFilter}&rdquo;
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Switch status filters or place a new order from the Storefront.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const nextStatus = getNextStatus(order.status);
            const isUpdating = updatingId === order.id;

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  {/* Left: Order Metadata */}
                  <div className="space-y-2.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-base font-extrabold text-slate-950">
                        {order.id}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                          STATUS_BADGE[order.status]
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="text-xs font-medium text-slate-500">
                        {formatOrderTime(order.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <span className="font-bold text-slate-900">
                        {order.customerName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                        <Phone className="h-3.5 w-3.5" />
                        {order.phoneNumber}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        {order.paymentMethod}
                      </span>
                      {order.payerPhone && (
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-xs font-semibold text-emerald-900">
                          Payer: {order.payerPhone}
                        </span>
                      )}
                      {order.paymentReference && (
                        <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-xs font-bold text-emerald-900">
                          Ref: {order.paymentReference}
                        </span>
                      )}
                    </div>

                    <div className="flex items-start gap-1.5 text-xs text-slate-600">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      <span>
                        <strong className="text-slate-900">
                          {order.zoneName}:
                        </strong>{" "}
                        {order.address}
                      </span>
                    </div>

                    {order.notes && (
                      <div className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900">
                        Note: {order.notes}
                      </div>
                    )}

                    {/* Compact Items */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {order.items.map((item) => (
                        <span
                          key={item.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800"
                        >
                          {item.quantity}× {item.title}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Right: Total & Status Controls */}
                  <div className="flex shrink-0 flex-col gap-3 border-t border-slate-100 pt-3 lg:w-64 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                    <div className="flex items-baseline justify-between lg:block">
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Order Total
                      </div>
                      <div className="font-mono text-xl font-extrabold text-slate-950">
                        {formatETB(order.total)}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500">
                        Update Status
                      </label>
                      <select
                        value={order.status}
                        disabled={isUpdating}
                        onChange={(e) =>
                          handleStatusChange(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        aria-label={`Update status for ${order.id}`}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-950 focus:border-slate-950 focus:outline-none disabled:opacity-60"
                      >
                        {ORDER_STATUSES.map((statusOption) => (
                          <option key={statusOption} value={statusOption}>
                            {statusOption}
                          </option>
                        ))}
                      </select>

                      {nextStatus && (
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            handleStatusChange(order.id, nextStatus)
                          }
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                        >
                          <span>Move to {nextStatus}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
