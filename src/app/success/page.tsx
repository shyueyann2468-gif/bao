import Link from "next/link";
import { Header } from "@/components/Header";
import { ClearCartOnMount } from "@/components/ClearCartOnMount";
import { getBillTransaction, type BillTransaction } from "@/lib/toyyibpay";
import { decodeOrderReference } from "@/lib/order-reference";
import { formatPrice } from "@/lib/format";
import { BUSINESS } from "@/data/menu";

async function fetchTransaction(billCode: string): Promise<BillTransaction | null> {
  try {
    return await getBillTransaction(billCode);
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
  searchParams: Promise<{ billcode?: string }>;
}) {
  const { billcode: billCode } = await searchParams;

  if (!billCode) {
    return <InfoScreen message="No order found." />;
  }

  const transaction = await fetchTransaction(billCode);

  if (!transaction) {
    return <InfoScreen message="We couldn't find that order." />;
  }

  if (transaction.status === "failed") {
    return (
      <>
        <Header title="Order Status" />
        <main className="flex-1 px-4 pb-8 pt-4">
          <div className="mb-4 flex flex-col items-center gap-2 rounded-2xl bg-red-50 py-6 text-center">
            <span className="text-4xl">⚠️</span>
            <h2 className="text-lg font-bold text-red-800">Payment didn&apos;t go through</h2>
            <p className="text-xs text-muted">Nothing was charged. Your cart is still saved.</p>
          </div>
          <Link
            href="/cart"
            className="block w-full rounded-full bg-brand py-3 text-center text-sm font-bold text-white"
          >
            Try again
          </Link>
        </main>
      </>
    );
  }

  const paid = transaction.status === "paid";
  const order = decodeOrderReference(transaction.reference);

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
            <p className="text-xs text-muted">
              Your bank is still confirming. Refresh this page in a moment.
            </p>
          </div>
        )}

        <section className="rounded-2xl border border-border bg-card p-4">
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Pickup</h3>
          {order ? (
            <p className="text-sm">
              <strong>{order.pickupDate}</strong> at <strong>{order.pickupTime}</strong>
            </p>
          ) : (
            <p className="text-sm text-muted">See your receipt for pickup details.</p>
          )}
          <p className="text-xs text-muted">{BUSINESS.pickupAddress}</p>
          {transaction.payerName && <p className="mt-2 text-sm">Name: {transaction.payerName}</p>}
          {transaction.payerPhone && <p className="text-sm">Phone: {transaction.payerPhone}</p>}
        </section>

        <section className="mt-4 rounded-2xl border border-border bg-card p-4">
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Order</h3>
          <div className="flex justify-between text-sm">
            <span>Reference</span>
            <span className="font-mono text-xs">{transaction.reference}</span>
          </div>
          {order && (
            <div className="mt-2 flex justify-between border-t border-border pt-2 text-sm font-bold">
              <span>Total {paid ? "paid" : "due"}</span>
              <span>{formatPrice(order.totalSen)}</span>
            </div>
          )}
        </section>

        <Link
          href="/"
          className="mt-6 block w-full rounded-full bg-brand py-3 text-center text-sm font-bold text-white"
        >
          Back to menu
        </Link>
      </main>
      {paid && <ClearCartOnMount />}
    </>
  );
}
