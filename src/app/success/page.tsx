import Link from "next/link";
import Stripe from "stripe";
import { Header } from "@/components/Header";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";
import { getStripe } from "@/lib/stripe";
import { formatPrice } from "@/lib/format";
import { BUSINESS } from "@/data/menu";

async function fetchSession(sessionId: string): Promise<Stripe.Checkout.Session | null> {
  try {
    const stripe = getStripe();
    return await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ["line_items"],
    });
  } catch {
    return null;
  }
}

function InfoScreen({ message }: { message: string }) {
  return (
    <>
      <Header title="Order Status" />
      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-sm text-muted">{message}</p>
        <Link href="/" className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">
          Back to menu
        </Link>
      </main>
    </>
  );
}

export default async function SuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;

  if (!sessionId) {
    return <InfoScreen message="No order found." />;
  }

  const session = await fetchSession(sessionId);

  if (!session) {
    return <InfoScreen message="We couldn't find that order." />;
  }

  const paid = session.payment_status === "paid";
  const meta = session.metadata ?? {};

  return (
    <>
      <Header title="Order Status" />
      <main className="flex-1 px-4 pb-8 pt-4">
        {paid ? (
          <div className="mb-4 flex flex-col items-center gap-2 rounded-2xl bg-brand-light/15 py-6 text-center">
            <span className="text-4xl">✅</span>
            <h2 className="text-lg font-bold text-brand-dark">Order confirmed!</h2>
            <p className="text-xs text-muted">Show this screen when you pick up.</p>
          </div>
        ) : (
          <div className="mb-4 flex flex-col items-center gap-2 rounded-2xl bg-yellow-50 py-6 text-center">
            <span className="text-4xl">⏳</span>
            <h2 className="text-lg font-bold text-yellow-800">Payment pending</h2>
          </div>
        )}

        <section className="rounded-2xl border border-border bg-card p-4">
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">
            Pickup
          </h3>
          <p className="text-sm">
            <strong>{meta.pickupDate}</strong> at <strong>{meta.pickupTime}</strong>
          </p>
          <p className="text-xs text-muted">{BUSINESS.pickupAddress}</p>
          <p className="mt-2 text-sm">Name: {meta.customerName}</p>
          <p className="text-sm">Phone: {meta.customerPhone}</p>
        </section>

        <section className="mt-4 rounded-2xl border border-border bg-card p-4">
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">
            Order Summary
          </h3>
          <div className="flex flex-col gap-1.5">
            {session.line_items?.data.map((li) => (
              <div key={li.id} className="flex justify-between text-sm">
                <span>
                  {li.quantity}× {li.description}
                </span>
                <span className="font-semibold">{formatPrice(li.amount_total ?? 0)}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between border-t border-border pt-2 text-sm font-bold">
            <span>Total</span>
            <span>{formatPrice(session.amount_total ?? 0)}</span>
          </div>
        </section>

        <Link
          href="/"
          className="mt-6 block w-full rounded-full bg-brand py-3 text-center text-sm font-bold text-white"
        >
          Back to menu
        </Link>
      </main>
      <ClearCartOnMount />
    </>
  );
}
