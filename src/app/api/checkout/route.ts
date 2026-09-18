import { NextRequest, NextResponse } from "next/server";
import { createBill, billPaymentUrl } from "@/lib/toyyibpay";
import { encodeOrderReference } from "@/lib/order-reference";
import { MENU, BUSINESS } from "@/data/menu";

type CheckoutLine = { id: string; quantity: number };

const MAX_QUANTITY_PER_ITEM = 20;

export async function POST(req: NextRequest) {
  let body: {
    lines?: CheckoutLine[];
    pickupDate?: string;
    pickupTime?: string;
    name?: string;
    phone?: string;
    email?: string;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { lines, pickupDate, pickupTime, name, phone, email } = body;

  if (!Array.isArray(lines) || lines.length === 0) {
    return NextResponse.json({ error: "Your cart is empty" }, { status: 400 });
  }
  if (!pickupDate || !/^\d{4}-\d{2}-\d{2}$/.test(pickupDate)) {
    return NextResponse.json({ error: "Please choose a pickup day" }, { status: 400 });
  }
  if (!pickupTime || typeof pickupTime !== "string") {
    return NextResponse.json({ error: "Please choose a pickup time" }, { status: 400 });
  }
  if (!name?.trim() || !phone?.trim()) {
    return NextResponse.json(
      { error: "Please enter your name and phone number" },
      { status: 400 }
    );
  }

  // Prices come from the menu, never from the browser.
  let totalSen = 0;
  const summaryParts: string[] = [];

  for (const line of lines) {
    const item = MENU.find((m) => m.id === line?.id);
    const quantity = Number(line?.quantity);
    if (!item || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY_PER_ITEM) {
      return NextResponse.json({ error: "Your cart contains an invalid item" }, { status: 400 });
    }
    totalSen += item.price * quantity;
    summaryParts.push(`${quantity}x ${item.name}`);
  }

  const reference = encodeOrderReference({ pickupDate, pickupTime, totalSen });
  if (!reference) {
    return NextResponse.json({ error: "Please choose a valid pickup time" }, { status: 400 });
  }

  const origin = req.headers.get("origin") ?? req.nextUrl.origin;

  try {
    const billCode = await createBill({
      name: `${BUSINESS.name} order`,
      description: `${summaryParts.join(", ")} | Pickup ${pickupDate} ${pickupTime}`,
      amountSen: totalSen,
      reference,
      returnUrl: `${origin}/success`,
      customerName: name.trim().slice(0, 200),
      customerPhone: phone.trim().slice(0, 50),
      customerEmail: email?.trim() ? email.trim().slice(0, 200) : "no-reply@example.com",
    });

    return NextResponse.json({ url: billPaymentUrl(billCode) });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not start payment";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
