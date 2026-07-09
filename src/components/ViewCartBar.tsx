"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/format";

export function ViewCartBar() {
  const { itemCount, subtotal } = useCart();

  if (itemCount === 0) return null;

  return (
    <div className="fixed bottom-[64px] left-0 right-0 z-10 px-4 pb-2">
      <Link
        href="/cart"
        className="mx-auto flex max-w-md items-center justify-between rounded-full bg-brand-dark px-5 py-3 text-white shadow-lg active:scale-[0.98]"
      >
        <span className="text-sm font-semibold">
          View cart · {itemCount} {itemCount === 1 ? "item" : "items"}
        </span>
        <span className="text-sm font-bold">{formatPrice(subtotal)}</span>
      </Link>
    </div>
  );
}
