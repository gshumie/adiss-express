"use client";

import { formatETB } from "@/lib/format";
import { CartItem } from "@/types/delivery";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";

interface CartSheetProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (itemId: string, delta: number) => void;
  onRemoveItem: (itemId: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
}

export function CartSheet({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
}: CartSheetProps) {
  if (!isOpen) return null;

  const totalCount = cart.reduce((sum, c) => sum + c.quantity, 0);
  const subtotal = cart.reduce(
    (sum, c) => sum + c.item.price * c.quantity,
    0
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-slate-950/60 backdrop-blur-xs sm:items-stretch"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      {/* Backdrop click */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Bottom Sheet on mobile, Slide-Over Drawer on desktop */}
      <div className="relative z-10 flex max-h-[88vh] w-full flex-col rounded-t-3xl bg-white shadow-2xl sm:max-h-full sm:max-w-md sm:rounded-l-3xl sm:rounded-tr-none">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-950">
                Your Cart
              </h2>
              <p className="text-xs font-medium text-slate-500">
                {totalCount} {totalCount === 1 ? "item" : "items"} selected
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={onClearCart}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-950"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-bold text-slate-900">
                Your cart is empty
              </p>
              <p className="mt-1 max-w-xs text-sm text-slate-500">
                Add food, groceries, or daily essentials from the storefront to
                start your order.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
              >
                Browse Store
              </button>
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.map(({ item, quantity }) => (
                <li
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                      {item.category}
                    </div>
                    <h3 className="truncate text-sm font-bold text-slate-950">
                      {item.title}
                    </h3>
                    <div className="mt-1 font-mono text-xs font-semibold text-slate-600">
                      {formatETB(item.price)} × {quantity} ={" "}
                      <span className="font-bold text-slate-950">
                        {formatETB(item.price * quantity)}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        aria-label={`Decrease ${item.title}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-6 text-center font-mono text-xs font-bold text-slate-950">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        aria-label={`Increase ${item.title}`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-white px-5 py-4">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-600">
                Subtotal ({totalCount} {totalCount === 1 ? "item" : "items"})
              </span>
              <span className="font-mono text-lg font-extrabold text-slate-950">
                {formatETB(subtotal)}
              </span>
            </div>
            <p className="mb-3 text-xs text-slate-500">
              Delivery fee (Br 50 – Br 120) is calculated by neighborhood at
              checkout.
            </p>
            <button
              type="button"
              onClick={onProceedToCheckout}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
