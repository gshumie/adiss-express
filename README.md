# AddisExpress — Same-Hour Local Delivery & Ordering Platform

A full-stack, mobile-first local delivery and ordering platform built for Addis Ababa with **Ethiopian Birr (`ETB` / `Br`)** pricing, neighborhood zone-based delivery fees, interactive **Telebirr** and **Bank Transfer** payment verification, **Neon PostgreSQL + Prisma v6** persistence, and automated **Gmail** HTML order receipts.

- **Live Production App:** [https://adiss-express.vercel.app](https://adiss-express.vercel.app)
- **GitHub Repository:** [https://github.com/gshumie/adiss-express](https://github.com/gshumie/adiss-express)

---

## Screenshots

### Multi-Category Storefront (`Food`, `Groceries`, `Essentials`, `Electronics`, `Fashion`, `Home & Living`)
![AddisExpress Storefront](public/screenshots/storefront.png)

### Interactive Telebirr Payment & Verification Checkout
![AddisExpress Telebirr Checkout](public/screenshots/checkout-telebirr.png)

### Vendor & Dispatch Operations (`Admin Panel`)
![AddisExpress Admin Panel](public/screenshots/admin-panel.png)

---

## Key Features

- **Multi-Category Storefront & Instant Search**: Browse and filter 22 local items across `All`, `Food`, `Groceries`, `Essentials`, `Electronics`, `Fashion`, and `Home & Living` with dynamic category counts, ETAs, and inline quantity steppers.
- **Slide-Over / Bottom-Sheet Cart**: Add, increment, decrement, and remove items with live item counts, `Br` subtotals, and `localStorage` persistence.
- **Zone-Based Delivery Checkout**: Dynamic delivery fee calculation across Addis Ababa (`Zone A — Central`: `Br 50`, `Zone B — Mid-City`: `Br 80`, `Zone C — Outer Ring`: `Br 120`).
- **Interactive Telebirr & Bank Transfer Verification**:
  - **Telebirr**: Displays exact payable `Br` total and merchant number with one-click copy, `*127#` / Telebirr App instructions, Ethiopian mobile number validation (`payerPhone`), and required Transaction Reference / Receipt ID (`paymentReference`).
  - **Bank Transfer**: Selectable Ethiopian bank accounts (**CBE**, **Awash**, **Dashen**) with copyable account numbers and required Bank Reference / Transaction ID.
  - **Cash on Delivery**: Direct checkout with no transaction reference required.
- **Live Order Tracking (`My Orders`)**: Instant order receipt modal with sequential `ORD-XXXX` IDs, 5-step live progress tracker (`Pending` → `Confirmed` → `Preparing` → `Out for Delivery` → `Delivered`), and lookup by Order ID, name, or phone number.
- **Admin Dispatch Panel**: Real-time order metrics (`Total Orders`, `Active`, `Delivered`, `Gross Volume` in `Br`), status filters, payment verification badges (`payerPhone` & `paymentReference`), one-click status progression, and `Reset / Clear All Orders`.
- **PostgreSQL Persistence & Gmail Alerts**: Orders persist in **Neon PostgreSQL** via **Prisma v6**, and `POST /api/orders` triggers formatted HTML order receipts to the admin via **Nodemailer** (Gmail SMTP).

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 & `lucide-react`
- **Database**: Neon PostgreSQL + Prisma ORM (`v6`)
- **Email Alerts**: Nodemailer (Gmail SMTP)
- **Deployment**: Vercel

---

## Environment Setup

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
GMAIL_USER="your-email@gmail.com"
GMAIL_APP_PASSWORD="your-16-char-app-password"
ADMIN_NOTIFY_EMAIL="your-email@gmail.com"

# Optional Telebirr merchant display settings
NEXT_PUBLIC_TELEBIRR_MERCHANT_PHONE="0911 000 000"
NEXT_PUBLIC_TELEBIRR_MERCHANT_NAME="AddisExpress"
```

---

## Local Development

```bash
npm install
npx prisma generate
npx prisma db push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification

```bash
npx tsc --noEmit
npm run build
```
