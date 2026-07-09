# Bao House

A mobile-friendly ordering app for a Chinese dessert bao business: browse the menu, add items to a cart, and pay online for **pickup** (no delivery). Built with Next.js, Tailwind CSS, and Stripe Checkout. It's installable to a phone's home screen like a native app (PWA).

## Features

- Mobile-first menu with categories (Steamed, Baked, Box Sets)
- Cart with quantity controls, persisted in the browser
- Pickup day/time picker + name/phone capture
- Secure payment via Stripe Checkout (redirect flow — no card data touches this app)
- Order confirmation screen showing pickup details and order summary
- Installable to a phone home screen (manifest + icons)

## 1. Set up Stripe

1. Create a free account at [stripe.com](https://dashboard.stripe.com/register).
2. Go to **Developers → API keys** and copy your **Secret key** (starts with `sk_test_...` for testing, `sk_live_...` for real payments).
3. Copy `.env.example` to `.env.local` and paste the key in:

   ```bash
   cp .env.example .env.local
   ```

   ```
   STRIPE_SECRET_KEY=sk_test_...
   ```

No other Stripe setup is required — the app creates a Checkout Session on the fly for each order, so you don't need to pre-create products/prices in the Stripe dashboard.

## 2. Customize your business

Edit `src/data/menu.ts`:

- `BUSINESS` — name, tagline, pickup address, pickup hours, phone number
- `MENU` — your bao items, descriptions, and prices (in cents)

Pickup day/time options are generated automatically in `src/lib/format.ts` (default: today + next 2 days, 11:00 AM–7:00 PM in 30-minute slots) — adjust there if your hours differ.

The app icon/logo is in `public/icons/` and `src/app/icon.png` / `src/app/apple-icon.png` — replace these with your own logo if you have one.

## 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) on your phone or in your browser's mobile device emulator.

Use [Stripe test cards](https://docs.stripe.com/testing#cards) (e.g. `4242 4242 4242 4242`, any future expiry, any CVC) to test the full checkout flow without real charges.

## 4. Deploy

Deploy to [Vercel](https://vercel.com/new) (or any Next.js host):

1. Push this repo to GitHub and import it in Vercel.
2. Add the `STRIPE_SECRET_KEY` environment variable in the Vercel project settings (use your **live** key for real payments).
3. Deploy. Share the URL with customers — they can open it in their phone's browser and tap "Add to Home Screen" to install it like an app.

## How orders work

There's no database — each order is a single Stripe Checkout Session. Pickup date/time and customer name/phone are stored as Stripe session metadata, and the confirmation page reads them back from Stripe after payment. You can see all orders and their details anytime in the [Stripe Dashboard](https://dashboard.stripe.com/payments).

If you outgrow this (e.g. want an orders list, SMS notifications, or a kitchen-facing dashboard), the next step would be adding a database and a Stripe webhook handler to record orders as they're paid.
