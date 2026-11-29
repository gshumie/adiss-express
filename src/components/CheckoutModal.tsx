"use client";

import { FormEvent, useState } from "react";
import { DELIVERY_ZONES, PAYMENT_METHODS } from "@/data/catalog";
import { formatETB } from "@/lib/format";
import {
  CartItem,
  DeliveryZoneId,
  Order,
  PaymentMethod,
} from "@/types/delivery";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Phone,
  User,
  X,
} from "lucide-react";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onOrderCreated: (order: Order) => void;
}

export function CheckoutModal({
  isOpen,
  onClose,
  cart,
  onOrderCreated,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [zoneId, setZoneId] = useState<DeliveryZoneId>("zone-a");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("Cash on Delivery");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const selectedZone =
    DELIVERY_ZONES.find((z) => z.id === zoneId) ?? DELIVERY_ZONES[0];
  const subtotal = cart.reduce(
    (sum, c) => sum + c.item.price * c.quantity,
    0
  );
  const total = subtotal + selectedZone.fee;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!customerName.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!phoneNumber.trim()) {
      setError("Please enter a valid phone number.");
      return;
    }
    if (!address.trim()) {
      setError("Please provide your exact address or nearby landmark.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phoneNumber: phoneNumber.trim(),
          zoneId,
          address: address.trim(),
          paymentMethod,
          notes: notes.trim(),
          items: cart.map((c) => ({
            id: c.item.id,
            title: c.item.title,
            category: c.item.category,
            price: c.item.price,
            quantity: c.quantity,
          })),
        }),
      });

      const data = (await response.json()) as {
        order?: Order;
        error?: string;
      };

      if (!response.ok || !data.order) {
        throw new Error(data.error ?? "Failed to place order.");
      }

      setCustomerName("");
      setPhoneNumber("");
      setAddress("");
      setNotes("");
      onOrderCreated(data.order);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to complete checkout."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
    >
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-950">
              Complete Your Order
            </h2>
            <p className="text-xs font-medium text-slate-500">
              Enter delivery details &amp; choose payment method
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-950"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5">
          <div className="space-y-5">
            {error && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Contact Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                  <User className="h-3.5 w-3.5" />
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Dawit Bekele"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-950 focus:border-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-950/10"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                  <Phone className="h-3.5 w-3.5" />
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g. +251 911 000 000"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-950 focus:border-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-950/10"
                />
              </div>
            </div>

            {/* Delivery Zone */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                <MapPin className="h-3.5 w-3.5" />
                Delivery Area / Neighborhood *
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {DELIVERY_ZONES.map((zone) => {
                  const selected = zone.id === zoneId;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setZoneId(zone.id)}
                      className={`flex flex-col justify-between rounded-2xl border p-3 text-left transition ${
                        selected
                          ? "border-slate-950 bg-slate-950 text-white shadow-sm"
                          : "border-slate-300 bg-white text-slate-900 hover:border-slate-400"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold">
                          {zone.name}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-xs font-bold ${
                            selected
                              ? "bg-emerald-500 text-slate-950"
                              : "bg-slate-100 text-slate-900"
                          }`}
                        >
                          {formatETB(zone.fee)}
                        </span>
                      </div>
                      <p
                        className={`mt-1.5 text-[11px] leading-snug ${
                          selected ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {zone.areas}
                      </p>
                      <p
                        className={`mt-1 text-[10px] font-semibold ${
                          selected ? "text-emerald-300" : "text-emerald-700"
                        }`}
                      >
                        ETA: {zone.eta}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Address / Landmark */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Exact Address / Landmark *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Building name, floor, apartment, or nearest landmark"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-950 focus:border-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-950/10"
              />
            </div>

            {/* Payment Method */}
            <div>
              <label className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                <CreditCard className="h-3.5 w-3.5" />
                Payment Method *
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {PAYMENT_METHODS.map((method) => {
                  const selected = method.id === paymentMethod;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`rounded-2xl border p-3 text-left transition ${
                        selected
                          ? "border-emerald-600 bg-emerald-50/80 ring-2 ring-emerald-600/20"
                          : "border-slate-300 bg-white hover:border-slate-400"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-950">
                          {method.label}
                        </span>
                        {selected && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-slate-600">
                        {method.hint}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Order Notes */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-700">
                Order Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Gate code, spice level, call on arrival..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-950 focus:border-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-950/10"
              />
            </div>

            {/* Totals Summary */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-mono font-semibold text-slate-900">
                  {formatETB(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Delivery Fee ({selectedZone.name})</span>
                <span className="font-mono font-semibold text-slate-900">
                  {formatETB(selectedZone.fee)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-950">
                <span>Total Due</span>
                <span className="font-mono text-lg text-emerald-700">
                  {formatETB(total)}
                </span>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Back to Cart
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Placing Order...
                </>
              ) : (
                <>Place Order · {formatETB(total)}</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
