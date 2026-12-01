"use client";

import { useMemo, useState } from "react";
import { CATEGORIES, CATALOG_ITEMS } from "@/data/catalog";
import { formatETB } from "@/lib/format";
import {
  CartItem,
  CatalogItem,
  CategoryFilter,
  ItemCategory,
} from "@/types/delivery";
import {
  Clock,
  Cpu,
  Home,
  MapPin,
  Minus,
  Package,
  Plus,
  Search,
  Shirt,
  ShoppingBasket,
  Sparkles,
  UtensilsCrossed,
  X,
} from "lucide-react";

interface StorefrontProps {
  cart: CartItem[];
  onAddToCart: (item: CatalogItem) => void;
  onUpdateQuantity: (itemId: string, delta: number) => void;
}

const CATEGORY_STYLE: Record<
  ItemCategory,
  { badge: string; iconBg: string; Icon: typeof UtensilsCrossed }
> = {
  Food: {
    badge: "bg-amber-100 text-amber-900 border-amber-200",
    iconBg: "bg-amber-50 text-amber-700",
    Icon: UtensilsCrossed,
  },
  Groceries: {
    badge: "bg-emerald-100 text-emerald-900 border-emerald-200",
    iconBg: "bg-emerald-50 text-emerald-700",
    Icon: ShoppingBasket,
  },
  Essentials: {
    badge: "bg-sky-100 text-sky-900 border-sky-200",
    iconBg: "bg-sky-50 text-sky-700",
    Icon: Package,
  },
  Electronics: {
    badge: "bg-violet-100 text-violet-900 border-violet-200",
    iconBg: "bg-violet-50 text-violet-700",
    Icon: Cpu,
  },
  Fashion: {
    badge: "bg-rose-100 text-rose-900 border-rose-200",
    iconBg: "bg-rose-50 text-rose-700",
    Icon: Shirt,
  },
  "Home & Living": {
    badge: "bg-teal-100 text-teal-900 border-teal-200",
    iconBg: "bg-teal-50 text-teal-700",
    Icon: Home,
  },
};

export function Storefront({
  cart,
  onAddToCart,
  onUpdateQuantity,
}: StorefrontProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CATALOG_ITEMS.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        q.length === 0 ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const getCartQuantity = (itemId: string) =>
    cart.find((c) => c.item.id === itemId)?.quantity ?? 0;

  return (
    <div className="w-full max-w-full space-y-6">
      {/* High-Contrast Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-slate-950 p-5 text-white shadow-md sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Same-hour dispatch across Addis Ababa</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Food, Groceries, Electronics &amp; More
            </h1>
            <p className="max-w-xl text-sm text-slate-300">
              Order local favorites, electronics, fashion, and home goods with
              transparent{" "}
              <span className="font-semibold text-white">ETB (Br)</span>{" "}
              pricing and live zone-based delivery tracking.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-end">
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-slate-100">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" />
              <span>Zones A, B &amp; C · From Br 50</span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-medium text-slate-100">
              <Clock className="h-3.5 w-3.5 text-amber-400" />
              <span>Avg. Delivery 20–45 min</span>
            </div>
          </div>
        </div>
      </section>

      {/* Search + Category Filter Bar */}
      <section className="space-y-3">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Doro Wat, earbuds, power bank, netela, jebena..."
            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-10 text-sm font-medium text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none focus:ring-2 focus:ring-slate-950/10"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Tabs (flex-wrap so zero horizontal scroll on any screen) */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category;
            const count =
              category === "All"
                ? CATALOG_ITEMS.length
                : CATALOG_ITEMS.filter((i) => i.category === category).length;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition sm:text-sm ${
                  isSelected
                    ? "bg-slate-950 text-white shadow-sm"
                    : "border border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-100"
                }`}
              >
                <span>{category}</span>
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
      </section>

      {/* Catalog Grid */}
      {filteredItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-base font-bold text-slate-900">
            No items match &ldquo;{searchQuery}&rdquo;
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your search or switching back to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
            }}
            className="mt-4 rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const style = CATEGORY_STYLE[item.category];
            const CategoryIcon = style.Icon;
            const qty = getCartQuantity(item.id);

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300 hover:shadow-md"
              >
                <div className="space-y-3">
                  {/* Top Row: Category Badge & ETA */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${style.badge}`}
                    >
                      <CategoryIcon className="h-3.5 w-3.5" />
                      {item.category}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {item.badge && (
                        <span className="rounded-full bg-slate-950 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                          {item.badge}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {item.eta}
                      </span>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h2 className="text-base font-bold text-slate-950">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Price & Action */}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                  <div>
                    <div className="font-mono text-lg font-extrabold text-slate-950">
                      {formatETB(item.price)}
                    </div>
                    {item.unit && (
                      <div className="text-[11px] font-medium text-slate-500">
                        per {item.unit}
                      </div>
                    )}
                  </div>

                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => onAddToCart(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600 active:scale-[0.98]"
                    >
                      <Plus className="h-4 w-4" />
                      Add to Cart
                    </button>
                  ) : (
                    <div className="inline-flex items-center gap-1 rounded-xl border border-slate-950 bg-slate-950 p-1 text-white">
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, -1)}
                        aria-label={`Decrease ${item.title} quantity`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 transition hover:bg-white/20"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-6 text-center font-mono text-xs font-bold">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQuantity(item.id, 1)}
                        aria-label={`Increase ${item.title} quantity`}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500 text-slate-950 transition hover:bg-emerald-400"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
