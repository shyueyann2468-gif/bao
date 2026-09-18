# Bao House

A mobile-friendly ordering app for a Malaysian Chinese dessert bao business: browse the menu, add items to a cart, and pay online for **pickup** (no delivery). Built with Next.js, Tailwind CSS, and [toyyibPay](https://toyyibpay.com). It's installable to a phone's home screen like a native app (PWA).

Customers pay with **Touch 'n Go eWallet, DuitNow QR, FPX online banking, or card** — the methods Malaysians actually use.

## Features

- Mobile-first menu with categories (Steamed, Baked, Box Sets)
- Cart with quantity controls, persisted in the browser
- Pickup day/time picker + name/phone capture
- Payment via toyyibPay (customer is redirected to toyyibPay's secure page — card and banking details never touch this app)
- Payment verified server-side before an order is shown as confirmed
- Installable to a phone home screen (manifest + icons)

## 1. Set up toyyibPay

toyyibPay accepts **individual sellers with a personal bank account** — no SSM registration required to start.

1. **Test first:** register a sandbox account at [dev.toyyibpay.com](https://dev.toyyibpay.com). It behaves like the real thing but moves no money.
2. In the dashboard, create a **Category** (e.g. "Bao Orders"). Copy its **Category Code**.
3. Go to your account settings and copy your **User Secret Key**.
4. Copy `.env.example` to `.env.local` and fill both in:

   ```bash
   cp .env.example .env.local
   ```

   ```
   TOYYIBPAY_SECRET_KEY=your-secret-key
   TOYYIBPAY_CATEGORY_CODE=your-category-code
   TOYYIBPAY_SANDBOX=true
   ```

5. When you're happy, register the real account at [toyyibpay.com](https://toyyibpay.com), swap in the live secret key and category code, and set `TOYYIBPAY_SANDBOX=false`.

> **Sandbox and live keys are not interchangeable.** A sandbox key only works with `TOYYIBPAY_SANDBOX=true`, and a live key only with `false`.

### Turning on Touch 'n Go and DuitNow QR

FPX and card are on by default. Touch 'n Go eWallet, DuitNow QR and the other wallets are enabled per merchant in your toyyibPay dashboard's payment channel settings — switch them on there and they appear on the payment page automatically. No code change needed.

## 2. Customize your business

Edit `src/data/menu.ts`:

- `BUSINESS` — name, tagline, pickup address, pickup hours, phone number
- `MENU` — your bao items, descriptions, and prices

**Prices are written in sen**, so `350` means RM3.50 and `1900` means RM19.00. Multiply your ringgit price by 100.

Pickup day/time options are generated in `src/lib/format.ts` (default: today + next 2 days, 11:00 AM–7:00 PM in 30-minute slots) — adjust there if your hours differ.

The app icon is in `public/icons/` and `src/app/icon.png` / `src/app/apple-icon.png` — replace with your own logo if you have one.

## 3. Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). With `TOYYIBPAY_SANDBOX=true` you can run a full order through to the confirmation screen without real money changing hands.

## 4. Deploy

Deploy to [Vercel](https://vercel.com/new) (or any Next.js host):

1. Push this repo to GitHub and import it in Vercel.
2. Add `TOYYIBPAY_SECRET_KEY`, `TOYYIBPAY_CATEGORY_CODE` and `TOYYIBPAY_SANDBOX` as environment variables in the Vercel project settings.
3. Deploy. Share the URL with customers — they can open it on their phone and tap "Add to Home Screen" to install it like an app.

## How orders work

There's no database. Each order becomes one toyyibPay bill:

- The **bill description** carries the item list and pickup slot, so you see exactly what to prepare in your toyyibPay dashboard.
- The **bill reference** encodes the pickup slot and total, which the confirmation screen reads back.
- Payment status is always re-checked directly with toyyibPay (`getBillTransactions`) before an order is shown as paid — the redirect back from toyyibPay is never trusted on its own, since a customer could edit it.

All orders and payouts are visible in your [toyyibPay dashboard](https://toyyibpay.com).

If you outgrow this (e.g. you want an order list, WhatsApp notifications, or a kitchen screen), the next step is adding a database plus a toyyibPay callback handler to record orders as they're paid.
