import {
  CatalogItem,
  CategoryFilter,
  DeliveryZone,
  OrderStatus,
  PaymentMethod,
} from "@/types/delivery";

export const CATEGORIES: CategoryFilter[] = [
  "All",
  "Food",
  "Groceries",
  "Essentials",
];

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: "zone-a",
    name: "Zone A — Central",
    areas: "Bole, Kazanchis, Piassa, Meskel Square",
    fee: 50,
    eta: "20–30 min",
  },
  {
    id: "zone-b",
    name: "Zone B — Mid-City",
    areas: "CMC, Gerji, Sarbet, Old Airport, Megenagna",
    fee: 80,
    eta: "30–45 min",
  },
  {
    id: "zone-c",
    name: "Zone C — Outer Ring",
    areas: "Ayat, Lebu, Akaki, Kaliti, Summit",
    fee: 120,
    eta: "45–60 min",
  },
];

export const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  hint: string;
}[] = [
  {
    id: "Cash on Delivery",
    label: "Cash on Delivery",
    hint: "Pay the rider in cash upon arrival",
  },
  {
    id: "Telebirr",
    label: "Telebirr",
    hint: "Instant mobile transfer on confirmation",
  },
  {
    id: "Bank Transfer",
    label: "Bank Transfer",
    hint: "CBE / Awash / Dashen direct transfer",
  },
];

export const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Preparing",
  "Out for Delivery",
  "Delivered",
];

export const CATALOG_ITEMS: CatalogItem[] = [
  {
    id: "food-doro-wat",
    title: "Special Doro Wat Combo",
    description:
      "Slow-simmered berbere chicken stew with boiled egg, ayib cheese, and two fresh teff injera.",
    price: 680,
    category: "Food",
    eta: "25–35 min",
    badge: "Popular",
    unit: "1 platter",
  },
  {
    id: "food-beyaynetu",
    title: "Fasting Beyaynetu Platter",
    description:
      "Colorful assortment of misir wat, kik alicha, gomen, beetroot, and shiro served on warm injera.",
    price: 420,
    category: "Food",
    eta: "20–30 min",
    badge: "Vegan",
    unit: "1 platter",
  },
  {
    id: "food-tibs-special",
    title: "Shekla Beef Tibs",
    description:
      "Sizzling rosemary-garlic beef cubes sautéed with green chili, onions, and awaze dipping sauce.",
    price: 750,
    category: "Food",
    eta: "25–35 min",
    unit: "1 serving",
  },
  {
    id: "food-chechebsa",
    title: "Honey & Spiced Butter Chechebsa",
    description:
      "Warm torn flatbread tossed in berbere-spiced niter kibbeh and topped with wildflower honey.",
    price: 290,
    category: "Food",
    eta: "15–25 min",
    unit: "1 bowl",
  },
  {
    id: "groc-teff-flour",
    title: "Magna White Teff Flour",
    description:
      "Stone-milled premium Debre Zeit white teff flour, triple-sieved and ready for baking.",
    price: 950,
    category: "Groceries",
    eta: "30–40 min",
    badge: "Best Seller",
    unit: "5 kg bag",
  },
  {
    id: "groc-yirgacheffe-coffee",
    title: "Yirgacheffe Roasted Coffee",
    description:
      "Medium-dark whole bean or fine ground Arabica with bright floral and citrus notes.",
    price: 620,
    category: "Groceries",
    eta: "20–30 min",
    unit: "500 g pack",
  },
  {
    id: "groc-injera-pack",
    title: "Fresh Pure Teff Injera",
    description:
      "Soft, tangy 100% teff injera baked fresh every morning and packed warm for delivery.",
    price: 340,
    category: "Groceries",
    eta: "20–30 min",
    unit: "10 pieces",
  },
  {
    id: "groc-sunflower-oil",
    title: "Refined Cooking Sunflower Oil",
    description:
      "Pure cholesterol-free sunflower cooking oil suitable for everyday frying and stews.",
    price: 780,
    category: "Groceries",
    eta: "25–35 min",
    unit: "2 L bottle",
  },
  {
    id: "ess-spring-water",
    title: "Natural Spring Water Pack",
    description:
      "Sealed 1-liter mineral spring water bottles for home or office hydration.",
    price: 360,
    category: "Essentials",
    eta: "20–30 min",
    badge: "Heavy Item",
    unit: "12 × 1 L",
  },
  {
    id: "ess-hygiene-bundle",
    title: "Home Care & Hygiene Bundle",
    description:
      "Includes antibacterial hand wash, multi-surface cleaner, dish soap, and 6-roll tissue pack.",
    price: 540,
    category: "Essentials",
    eta: "25–35 min",
    unit: "4-item kit",
  },
  {
    id: "ess-power-bank",
    title: "Fast-Charge Power Bank 10,000mAh",
    description:
      "Dual-output USB-C & USB-A portable charger with LED battery indicator for outages.",
    price: 1650,
    category: "Essentials",
    eta: "30–45 min",
    badge: "Express",
    unit: "1 unit",
  },
  {
    id: "ess-first-aid",
    title: "Family First-Aid & Pharmacy Kit",
    description:
      "Essential bandages, antiseptic wipes, digital thermometer, and pain-relief basics.",
    price: 490,
    category: "Essentials",
    eta: "20–30 min",
    unit: "1 compact box",
  },
];
