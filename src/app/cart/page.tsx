"use client";

import { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { QuantityStepper } from "@/components/QuantityStepper";
import { useCart } from "@/lib/cart-context";
import { formatPrice, getPickupDays, getPickupTimeSlots } from "@/lib/format";

const pickupDays = getPickupDays();
const pickupTimeSlots = getPickupTimeSlots();

export default function CartPage() {
  const { itemsWithDetails, subtotal, setQuantity, removeItem } = useCart();
  const [pickupDate, setPickupDate] = useState(pickupDays[0].value);
  const [pickupTime, setPickupTime] = useState(pickupTimeSlots[0]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = itemsWithDetails.length > 0 && name.trim() && phone.trim();

  async function handleCheckout() {
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: itemsWithDetails.map((l) => ({ id: l.item.id, quantity: l.quantity })),
          pickupDate,
          pickupTime,
          name,
          phone,
          email,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      window.location.href = data.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  if (itemsWithDetails.length === 0) {
    return (
      <>
        <Header title="Your Cart" />
        <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <span className="text-4xl">🧺</span>
          <p className="text-sm text-muted">Your cart is empty.</p>
          <Link
            href="/"
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white"
          >
            Browse the menu
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <Header title="Your Cart" />
      <main className="flex-1 px-4 pb-8 pt-4">
        <div className="flex flex-col gap-2.5">
          {itemsWithDetails.map(({ item, quantity, lineTotal }) => (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-background text-2xl">
                {item.emoji}
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold">{item.name}</h3>
                <p className="text-xs text-muted">{formatPrice(item.price)} each</p>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <QuantityStepper
                  quantity={quantity}
                  onIncrement={() => setQuantity(item.id, quantity + 1)}
                  onDecrement={() => setQuantity(item.id, quantity - 1)}
                />
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="text-[11px] text-muted underline"
                >
                  Remove
                </button>
              </div>
              <span className="w-14 shrink-0 text-right text-sm font-bold">
                {formatPrice(lineTotal)}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-brand-light/15 px-4 py-3 text-sm font-bold text-brand-dark">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>

        <section className="mt-6">
          <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">
            Pickup Details
          </h2>
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
            <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
              Pickup day
              <select
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              >
                {pickupDays.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
              Pickup time
              <select
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground"
              >
                {pickupTimeSlots.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
              Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted/60"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
              Phone
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="For pickup updates"
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted/60"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-muted">
              Email (optional)
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="For your payment receipt"
                className="rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted/60"
              />
            </label>
          </div>
        </section>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
        )}

        <button
          type="button"
          disabled={!canSubmit || submitting}
          onClick={handleCheckout}
          className="mt-6 w-full rounded-full bg-brand py-3 text-sm font-bold text-white disabled:opacity-50"
        >
          {submitting ? "Redirecting to payment…" : `Pay ${formatPrice(subtotal)} & Place Order`}
        </button>
        <p className="mt-2 text-center text-[11px] text-muted">
          Pay with Touch &apos;n Go, DuitNow, online banking (FPX) or card.
        </p>
      </main>
    </>
  );
}
