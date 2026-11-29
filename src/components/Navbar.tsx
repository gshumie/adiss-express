"use client";

import { AppView } from "@/types/delivery";
import { formatETB } from "@/lib/format";
import {
  ClipboardList,
  ShieldCheck,
  ShoppingBag,
  Store,
  Zap,
} from "lucide-react";

interface NavbarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  cartCount: number;
  cartSubtotal: number;
  onOpenCart: () => void;
  pendingOrdersCount: number;
}

export function Navbar({
  activeView,
  onSelectView,
  cartCount,
  cartSubtotal,
  onOpenCart,
  pendingOrdersCount,
}: NavbarProps) {
  const navItems: { id: AppView; label: string; icon: typeof Store }[] = [
    { id: "store", label: "Store", icon: Store },
    { id: "orders", label: "My Orders", icon: ClipboardList },
    { id: "admin", label: "Admin Panel", icon: ShieldCheck },
  ];

  return (
    <>
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-40 w-full max-w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectView("store")}
            className="flex min-w-0 items-center gap-2.5 text-left"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-emerald-400 shadow-sm">
              <Zap className="h-5 w-5 fill-current" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-base font-bold tracking-tight text-slate-950 sm:text-lg">
                AddisExpress
              </div>
              <div className="truncate text-[11px] font-medium text-slate-500">
                Local Delivery · ETB (Br)
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 md:flex"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectView(item.id)}
                  className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? "bg-slate-950 text-white shadow-sm"
                      : "text-slate-600 hover:bg-white hover:text-slate-950"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.id === "admin" && pendingOrdersCount > 0 && (
                    <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-bold text-slate-950">
                      {pendingOrdersCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-950 px-1.5 text-xs font-bold text-white">
              {cartCount}
            </span>
            {cartCount > 0 && (
              <span className="hidden border-l border-emerald-400/50 pl-2 font-mono text-xs sm:inline">
                {formatETB(cartSubtotal)}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1 px-2 py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 text-xs font-semibold transition ${
                  isActive
                    ? "bg-slate-950 text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <div className="relative">
                  <Icon className="h-4 w-4" />
                  {item.id === "admin" && pendingOrdersCount > 0 && (
                    <span className="absolute -right-2.5 -top-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-bold text-slate-950">
                      {pendingOrdersCount}
                    </span>
                  )}
                </div>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
