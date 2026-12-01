"use client";

import { useEffect, useMemo, useState } from "react";
import { formatETB, formatOrderTime } from "@/lib/format";
import {
  LastCustomerDetails,
  loadLastCustomerFromStorage,
} from "@/lib/storage";
import { Order } from "@/types/delivery";
import { OrderStatusTracker } from "./OrderStatusTracker";
import {
  ClipboardList,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";

interface MyOrdersViewProps {
  orders: Order[];
  isLoading: boolean;
  onRefresh: () => void;
  onBackToStore: () => void;
}

export function MyOrdersView({
  orders,
  isLoading,
  onRefresh,
  onBackToStore,
}: MyOrdersViewProps) {
  const [lookupQuery, setLookupQuery] = useState("");
  const [lastCustomer, setLastCustomer] = useState<LastCustomerDetails | null>(
    null
  );

  useEffect(() => {
    setLastCustomer(loadLastCustomerFromStorage());
  }, []);

  const filteredOrders = useMemo(() => {
    const q = lookupQuery.trim().toLowerCase();
    if (!q) return orders;
    const digits = q.replace(/\D/g, "");
    return orders.filter((order) => {
      const matchesId = order.id.toLowerCase().includes(q);
      const matchesName = order.customerName.toLowerCase().includes(q);
      const matchesPhone =
        digits.length > 0 &&
        order.phoneNumber.replace(/\D/g, "").includes(digits);
      return matchesId || matchesName || matchesPhone;
    });
  }, [orders, lookupQuery]);

  return (
    <div className="w-full max-w-full space-y-6">
      {/* Header & Refresh */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">
            My Orders &amp; Live Tracking
          </h1>
          <p className="text-sm text-slate-600">
            Look up any order by Order ID (e.g.{" "}
            <span className="font-mono font-semibold text-slate-900">
              ORD-1001
            </span>
            ) or phone number.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 shadow-xs transition hover:bg-slate-100 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
          />
          Refresh Status
        </button>
      </div>

      {/* Lookup Input */}
      <div className="space-y-2.5">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={lookupQuery}
            onChange={(e) => setLookupQuery(e.target.value)}
            placeholder="Search by Order ID (ORD-1001), customer name, or phone..."
            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-10 text-sm font-medium text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-950/10"
          />
          {lookupQuery && (
            <button
              type="button"
              onClick={() => setLookupQuery("")}
              aria-label="Clear lookup"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {lastCustomer?.phone && !lookupQuery && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              1-tap lookup:
            </span>
            <button
              type="button"
              onClick={() => setLookupQuery(lastCustomer.phone)}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100"
            >
              <Phone className="h-3 w-3 text-emerald-700" />
              <span>
                {lastCustomer.name
                  ? `${lastCustomer.name} (${lastCustomer.phone})`
                  : lastCustomer.phone}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <ClipboardList className="h-6 w-6" />
          </div>
          <p className="mt-3 text-base font-bold text-slate-900">
            {lookupQuery
              ? `No orders found for "${lookupQuery}"`
              : "No orders placed yet"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {lookupQuery
              ? "Check the Order ID or phone number and try again."
              : "Head over to the store to place your first local delivery order."}
          </p>
          <button
            type="button"
            onClick={lookupQuery ? () => setLookupQuery("") : onBackToStore}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
          >
            <ShoppingBag className="h-4 w-4" />
            {lookupQuery ? "Show All Orders" : "Browse Store"}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
            >
              {/* Top Row */}
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-extrabold text-slate-950">
                      {order.id}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900">
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-slate-500">
                    Placed {formatOrderTime(order.createdAt)} ·{" "}
                    {order.paymentMethod}
                    {order.paymentReference
                      ? ` · Ref: ${order.paymentReference}`
                      : ""}
                  </p>
                </div>

                <div className="text-right">
                  <div className="font-mono text-lg font-extrabold text-slate-950">
                    {formatETB(order.total)}
                  </div>
                  <div className="text-xs text-slate-500">
                    incl. {formatETB(order.deliveryFee)} delivery
                  </div>
                </div>
              </div>

              {/* Status Tracker */}
              <div className="py-4">
                <OrderStatusTracker status={order.status} />
              </div>

              {/* Details & Items */}
              <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-3.5 text-xs sm:grid-cols-2">
                <div className="space-y-1.5">
                  <div className="font-bold text-slate-900">
                    {order.customerName}
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span>{order.phoneNumber}</span>
                  </div>
                  <div className="flex items-start gap-1.5 text-slate-600">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>
                      <strong>{order.zoneName}:</strong> {order.address}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="font-bold uppercase tracking-wide text-slate-500">
                    Items ({order.items.reduce((s, i) => s + i.quantity, 0)})
                  </div>
                  <ul className="space-y-1 text-slate-700">
                    {order.items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="truncate">
                          {item.quantity}× {item.title}
                        </span>
                        <span className="shrink-0 font-mono font-semibold text-slate-950">
                          {formatETB(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
