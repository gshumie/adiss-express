"use client";

import { formatETB, formatOrderTime } from "@/lib/format";
import { Order } from "@/types/delivery";
import { OrderStatusTracker } from "./OrderStatusTracker";
import { CheckCircle2, ClipboardList, MapPin, Phone, X } from "lucide-react";

interface OrderReceiptModalProps {
  order: Order | null;
  onClose: () => void;
  onViewMyOrders: () => void;
}

export function OrderReceiptModal({
  order,
  onClose,
  onViewMyOrders,
}: OrderReceiptModalProps) {
  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Order Receipt"
    >
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Top Banner */}
        <div className="flex items-start justify-between bg-slate-950 px-5 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Order Confirmed
              </p>
              <h2 className="font-mono text-xl font-extrabold">{order.id}</h2>
              <p className="text-xs text-slate-300">
                Placed {formatOrderTime(order.createdAt)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="rounded-xl p-2 text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Live Status Tracker */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Live Status
              </span>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                {order.status}
              </span>
            </div>
            <OrderStatusTracker status={order.status} />
          </div>

          {/* Delivery Info */}
          <div className="space-y-2 rounded-2xl border border-slate-200 p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-950">
                {order.customerName}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                <Phone className="h-3.5 w-3.5" />
                {order.phoneNumber}
              </span>
            </div>
            <div className="flex items-start gap-2 text-xs text-slate-600">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
              <span>
                <strong className="text-slate-900">{order.zoneName}:</strong>{" "}
                {order.address}
              </span>
            </div>
            <div className="text-xs text-slate-600">
              Payment:{" "}
              <span className="font-bold text-slate-900">
                {order.paymentMethod}
              </span>
              {order.payerPhone && (
                <span className="ml-2 text-slate-500">
                  ({order.payerPhone})
                </span>
              )}
            </div>
            {order.paymentReference && (
              <div className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs text-emerald-900">
                Ref:{" "}
                <span className="font-mono font-bold">
                  {order.paymentReference}
                </span>
              </div>
            )}
            {order.notes && (
              <div className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
                Note: {order.notes}
              </div>
            )}
          </div>

          {/* Items */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Receipt Summary
            </h3>
            <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200 px-4">
              {order.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="font-medium text-slate-800">
                    {item.quantity}× {item.title}
                  </span>
                  <span className="font-mono font-semibold text-slate-950">
                    {formatETB(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="space-y-1 pt-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono">{formatETB(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Fee</span>
                <span className="font-mono">
                  {formatETB(order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-950">
                <span>Total</span>
                <span className="font-mono text-emerald-700">
                  {formatETB(order.total)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50 p-4 sm:flex-row">
          <button
            type="button"
            onClick={onViewMyOrders}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-3 text-sm font-bold text-white hover:bg-slate-800"
          >
            <ClipboardList className="h-4 w-4" />
            Track in My Orders
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
