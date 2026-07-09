import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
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
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { lines, pickupDate, pickupTime, name, phone } = body;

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
    return NextResponse.json({ error: "Please enter your name and phone number" }, { status: 400 });
  }

  const lineItems: {
    price_data: {
      currency: string;
      unit_amount: number;
      product_data: { name: string; description: string };
    };
    quantity: number;
  }[] = [];

  for (const line of lines) {
    const item = MENU.find((m) => m.id === line?.id);
    const quantity = Number(line?.quantity);
    if (!item || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY_PER_ITEM) {
      return NextResponse.json({ error: "Your cart contains an invalid item" }, { status: 400 });
    }
    lineItems.push({
      price_data: {
        currency: BUSINESS.currency,
        unit_amount: item.price,
        product_data: { name: item.name, description: item.description },
      },
      quantity,
    });
  }

  const origin = req.headers.get("origin") ?? req.nextUrl.origin;

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: `${origin}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
      phone_number_collection: { enabled: false },
      metadata: {
        pickupDate,
        pickupTime,
        customerName: name.trim().slice(0, 200),
        customerPhone: phone.trim().slice(0, 50),
      },
    });

    if (!session.url) {
      return NextResponse.json({ error: "Could not start checkout" }, { status: 500 });
    }

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not start checkout";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
