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
  "Electronics",
  "Fashion",
  "Home & Living",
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
  {
    id: "elec-power-bank-20k",
    title: "20,000mAh Fast Power Bank",
    description:
      "High-capacity 22.5W USB-C & dual USB-A portable charger built for multi-day phone backups.",
    price: 2450,
    category: "Electronics",
    eta: "25–40 min",
    badge: "Best Seller",
    unit: "1 unit",
  },
  {
    id: "elec-wireless-earbuds",
    title: "Wireless Bluetooth Earbuds",
    description:
      "Crisp stereo sound with active noise reduction, touch controls, and 24-hour pocket charging case.",
    price: 1890,
    category: "Electronics",
    eta: "25–40 min",
    badge: "Popular",
    unit: "1 pair + case",
  },
  {
    id: "elec-gan-charger-65w",
    title: "USB-C Fast Wall Charger 65W",
    description:
      "Compact GaN fast adapter with dual USB-C & USB-A ports for laptops, tablets, and phones.",
    price: 1350,
    category: "Electronics",
    eta: "20–35 min",
    unit: "1 adapter",
  },
  {
    id: "elec-led-desk-lamp",
    title: "Smart LED Desk Lamp",
    description:
      "Foldable eye-care study lamp with 3 color temperatures, touch dimmer, and rechargeable battery.",
    price: 1180,
    category: "Electronics",
    eta: "30–45 min",
    badge: "Rechargeable",
    unit: "1 lamp",
  },
  {
    id: "fash-cotton-netela",
    title: "Handwoven Cotton Netela Scarf",
    description:
      "Soft, breathable 100% Ethiopian cotton netela with woven tibeb border for everyday or formal wear.",
    price: 1450,
    category: "Fashion",
    eta: "30–45 min",
    badge: "Artisan",
    unit: "1 piece",
  },
  {
    id: "fash-leather-crossbody",
    title: "Classic Leather Crossbody Bag",
    description:
      "Genuine Ethiopian leather shoulder bag with adjustable strap and zippered organizer pockets.",
    price: 2850,
    category: "Fashion",
    eta: "35–50 min",
    unit: "1 bag",
  },
  {
    id: "fash-everyday-sneakers",
    title: "Breathable Everyday Sneakers",
    description:
      "Lightweight cushioned mesh walking shoes designed for all-day city comfort.",
    price: 3200,
    category: "Fashion",
    eta: "40–55 min",
    badge: "New",
    unit: "1 pair",
  },
  {
    id: "home-jebena-set",
    title: "Traditional Jebena Coffee Set",
    description:
      "Hand-fired clay jebena pot paired with six ceramic sini cups and woven mat.",
    price: 1650,
    category: "Home & Living",
    eta: "30–45 min",
    badge: "Local Craft",
    unit: "Jebena + 6 cups",
  },
  {
    id: "home-ceramic-pan",
    title: "Non-Stick Ceramic Frying Pan (28cm)",
    description:
      "Scratch-resistant granite-coated skillet with heat-insulated handle and tempered glass lid.",
    price: 1920,
    category: "Home & Living",
    eta: "30–45 min",
    unit: "1 pan + lid",
  },
  {
    id: "home-bath-towels",
    title: "Soft Cotton Bath Towel Set",
    description:
      "Plush, quick-dry 550 GSM combed cotton bath and hand towel bundle.",
    price: 1280,
    category: "Home & Living",
    eta: "25–40 min",
    unit: "2-piece set",
  },
];
