"use client";

import { MenuItem } from "@/data/menu";
import { formatPrice } from "@/lib/format";
import { useCart } from "@/lib/cart-context";
import { QuantityStepper } from "./QuantityStepper";

export function MenuItemCard({ item }: { item: MenuItem }) {
  const { lines, addItem, setQuantity } = useCart();
  const quantity = lines.find((l) => l.id === item.id)?.quantity ?? 0;

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 shadow-sm">
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-background text-3xl">
        {item.emoji}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <h3 className="truncate text-sm font-semibold">{item.name}</h3>
          {item.popular && (
            <span className="shrink-0 rounded-full bg-brand-light/20 px-1.5 py-0.5 text-[10px] font-semibold text-brand-dark">
              Popular
            </span>
          )}
        </div>
        <p className="line-clamp-2 text-xs text-muted">{item.description}</p>
        <p className="mt-1 text-sm font-bold text-brand-dark">{formatPrice(item.price)}</p>
      </div>
      <div className="shrink-0">
        {quantity === 0 ? (
          <button
            type="button"
            onClick={() => addItem(item.id)}
            className="rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-white active:scale-95"
          >
            Add
          </button>
        ) : (
          <QuantityStepper
            quantity={quantity}
            onIncrement={() => setQuantity(item.id, quantity + 1)}
            onDecrement={() => setQuantity(item.id, quantity - 1)}
          />
        )}
      </div>
    </div>
  );
}
