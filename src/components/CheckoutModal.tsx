"use client";

import { FormEvent, useEffect, useState } from "react";
import { DELIVERY_ZONES, PAYMENT_METHODS } from "@/data/catalog";
import { formatETB } from "@/lib/format";
import {
  loadLastCustomerFromStorage,
  saveLastCustomerToStorage,
} from "@/lib/storage";
import {
  AuthUser,
  CartItem,
  DeliveryZoneId,
  Order,
  PaymentMethod,
} from "@/types/delivery";
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  MapPin,
  Phone,
  Smartphone,
  User,
  X,
} from "lucide-react";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onOrderCreated: (order: Order) => void;
  currentUser: AuthUser | null;
  onOpenAuth: () => void;
}

const TELEBIRR_MERCHANT_PHONE =
  process.env.NEXT_PUBLIC_TELEBIRR_MERCHANT_PHONE?.trim() || "0911 000 000";
const TELEBIRR_MERCHANT_NAME =
  process.env.NEXT_PUBLIC_TELEBIRR_MERCHANT_NAME?.trim() || "AddisExpress";

const ETHIOPIAN_BANKS = [
  {
    id: "CBE",
    name: "Commercial Bank of Ethiopia (CBE)",
    accountNumber: "1000 1234 5678 9",
    accountHolder: "AddisExpress",
  },
  {
    id: "Awash",
    name: "Awash Bank",
    accountNumber: "0132 0987 6543 00",
    accountHolder: "AddisExpress",
  },
  {
    id: "Dashen",
    name: "Dashen Bank",
    accountNumber: "5019 4567 8901 2",
    accountHolder: "AddisExpress",
  },
] as const;

type BankId = (typeof ETHIOPIAN_BANKS)[number]["id"];

function isValidEthiopianMobile(phone: string): boolean {
  const normalized = phone.replace(/[\s\-()]/g, "");
  return /^(\+?251|0)(9|7)\d{8}$/.test(normalized);
}

export function CheckoutModal({
  isOpen,
  onClose,
  cart,
  onOrderCreated,
  currentUser,
  onOpenAuth,
}: CheckoutModalProps) {
  const [customerName, setCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [zoneId, setZoneId] = useState<DeliveryZoneId>("zone-a");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("Cash on Delivery");
  const [payerPhone, setPayerPhone] = useState("");
  const [hasEditedPayerPhone, setHasEditedPayerPhone] = useState(false);
  const [paymentReference, setPaymentReference] = useState("");
  const [selectedBank, setSelectedBank] = useState<BankId>("CBE");
  const [notes, setNotes] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (currentUser) {
      setCustomerName((prev) => prev || currentUser.fullName);
      setPhoneNumber((prev) => prev || currentUser.phone);
      if (!hasEditedPayerPhone) {
        setPayerPhone((prev) => prev || currentUser.phone);
      }
      if (currentUser.defaultZone) {
        setZoneId(currentUser.defaultZone);
      }
      if (currentUser.defaultAddress) {
        setAddress((prev) => prev || currentUser.defaultAddress || "");
      }
      return;
    }

    const lastCustomer = loadLastCustomerFromStorage();
    if (lastCustomer) {
      setCustomerName((prev) => prev || lastCustomer.name);
      setPhoneNumber((prev) => prev || lastCustomer.phone);
      if (!hasEditedPayerPhone) {
        setPayerPhone((prev) => prev || lastCustomer.phone);
      }
    }
  }, [isOpen, currentUser, hasEditedPayerPhone]);

  if (!isOpen) return null;

  const selectedZone =
    DELIVERY_ZONES.find((z) => z.id === zoneId) ?? DELIVERY_ZONES[0];
  const subtotal = cart.reduce(
    (sum, c) => sum + c.item.price * c.quantity,
    0
  );
  const total = subtotal + selectedZone.fee;
  const activeBank =
    ETHIOPIAN_BANKS.find((b) => b.id === selectedBank) ?? ETHIOPIAN_BANKS[0];

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  function handleCustomerPhoneChange(value: string) {
    setPhoneNumber(value);
    if (!hasEditedPayerPhone) {
      setPayerPhone(value);
    }
  }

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

    let finalPayerPhone: string | undefined;
    let finalPaymentReference: string | undefined;

    if (paymentMethod === "Telebirr") {
      if (!payerPhone.trim() || !isValidEthiopianMobile(payerPhone)) {
        setError(
          "Please enter a valid Ethiopian Telebirr phone number (09... or +2519...)."
        );
        return;
      }
      if (!paymentReference.trim()) {
        setError(
          "Please enter your Telebirr Transaction Reference / Receipt ID."
        );
        return;
      }
      finalPayerPhone = payerPhone.trim();
      finalPaymentReference = paymentReference.trim();
    } else if (paymentMethod === "Bank Transfer") {
      if (!paymentReference.trim()) {
        setError(
          `Please enter your ${activeBank.id} Bank Reference / Transaction ID.`
        );
        return;
      }
      finalPayerPhone = payerPhone.trim() || undefined;
      finalPaymentReference = `${activeBank.id} · ${paymentReference.trim()}`;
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
          payerPhone: finalPayerPhone,
          paymentReference: finalPaymentReference,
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

      saveLastCustomerToStorage({
        name: customerName.trim(),
        phone: phoneNumber.trim(),
      });

      setCustomerName("");
      setPhoneNumber("");
      setAddress("");
      setPayerPhone("");
      setHasEditedPayerPhone(false);
      setPaymentReference("");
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

            {!currentUser && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs">
                <span className="font-medium text-emerald-950">
                  Sign in to save your details &amp; track orders automatically.
                </span>
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="font-extrabold text-emerald-700 underline underline-offset-2 hover:text-emerald-900"
                >
                  Sign In / Register
                </button>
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
                  onChange={(e) => handleCustomerPhoneChange(e.target.value)}
                  placeholder="e.g. 0911 000 000"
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
                      onClick={() => {
                        setPaymentMethod(method.id);
                        setError(null);
                      }}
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

            {/* Interactive Telebirr Payment Card */}
            {paymentMethod === "Telebirr" && (
              <div className="space-y-4 rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-600 text-white">
                      <Smartphone className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-950">
                        Telebirr Payment Details
                      </h3>
                      <p className="text-[11px] font-medium text-emerald-900">
                        Dial <span className="font-mono font-bold">*127#</span>{" "}
                        or open Telebirr App → Send Money
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5">
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        Payable Amount
                      </div>
                      <div className="font-mono text-base font-extrabold text-emerald-700">
                        {formatETB(total)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy("telebirr-amount", String(total))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                    >
                      {copiedKey === "telebirr-amount" ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5">
                    <div className="min-w-0">
                      <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                        Merchant ({TELEBIRR_MERCHANT_NAME})
                      </div>
                      <div className="truncate font-mono text-sm font-extrabold text-slate-950">
                        {TELEBIRR_MERCHANT_PHONE}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          "telebirr-phone",
                          TELEBIRR_MERCHANT_PHONE.replace(/\s+/g, "")
                        )
                      }
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                    >
                      {copiedKey === "telebirr-phone" ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-800">
                      Telebirr Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={payerPhone}
                      onChange={(e) => {
                        setHasEditedPayerPhone(true);
                        setPayerPhone(e.target.value);
                      }}
                      placeholder="0911 000 000 or +2519..."
                      className="w-full rounded-xl border border-emerald-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-950 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-800">
                      Transaction Reference / Receipt ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="e.g. BKL9X2..."
                      className="w-full rounded-xl border border-emerald-300 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold uppercase text-slate-950 placeholder:normal-case placeholder:font-sans placeholder:font-normal focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Bank Transfer Card */}
            {paymentMethod === "Bank Transfer" && (
              <div className="space-y-4 rounded-2xl border border-sky-300 bg-sky-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-700 text-white">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-950">
                        Bank Transfer Details
                      </h3>
                      <p className="text-[11px] font-medium text-sky-900">
                        Transfer the exact amount and enter your transaction ID
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy("bank-amount", String(total))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-1.5 font-mono text-xs font-extrabold text-sky-900 hover:bg-sky-100"
                  >
                    <span>Payable: {formatETB(total)}</span>
                    {copiedKey === "bank-amount" ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-sky-700" />
                    )}
                  </button>
                </div>

                {/* Bank Selector */}
                <div className="grid grid-cols-3 gap-2">
                  {ETHIOPIAN_BANKS.map((bank) => {
                    const active = bank.id === selectedBank;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => setSelectedBank(bank.id)}
                        className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                          active
                            ? "border-sky-700 bg-sky-700 text-white"
                            : "border-sky-200 bg-white text-slate-800 hover:bg-sky-100/60"
                        }`}
                      >
                        {bank.id}
                      </button>
                    );
                  })}
                </div>

                {/* Selected Bank Account */}
                <div className="flex items-center justify-between gap-3 rounded-xl border border-sky-200 bg-white px-3.5 py-2.5">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-slate-600">
                      {activeBank.name} · {activeBank.accountHolder}
                    </div>
                    <div className="truncate font-mono text-sm font-extrabold text-slate-950">
                      {activeBank.accountNumber}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(
                        "bank-account",
                        activeBank.accountNumber.replace(/\s+/g, "")
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                  >
                    {copiedKey === "bank-account" ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-800">
                    Bank Reference / Transaction ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    placeholder={`e.g. FT26119... (${activeBank.id})`}
                    className="w-full rounded-xl border border-sky-300 bg-white px-3.5 py-2.5 font-mono text-sm font-semibold uppercase text-slate-950 placeholder:normal-case placeholder:font-sans placeholder:font-normal focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                  />
                </div>
              </div>
            )}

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
            <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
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
