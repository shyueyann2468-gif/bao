const SANDBOX_HOST = "https://dev.toyyibpay.com";
const PRODUCTION_HOST = "https://toyyibpay.com";

/** Sandbox keys only work against dev.toyyibpay.com, live keys only against toyyibpay.com. */
export function toyyibpayHost(): string {
  return process.env.TOYYIBPAY_SANDBOX === "true" ? SANDBOX_HOST : PRODUCTION_HOST;
}

function credentials() {
  const secretKey = process.env.TOYYIBPAY_SECRET_KEY;
  const categoryCode = process.env.TOYYIBPAY_CATEGORY_CODE;
  if (!secretKey || !categoryCode) {
    throw new Error(
      "TOYYIBPAY_SECRET_KEY and TOYYIBPAY_CATEGORY_CODE must be set. See .env.example."
    );
  }
  return { secretKey, categoryCode };
}

export type CreateBillInput = {
  /** Shown as the bill title in toyyibPay. Keep it short. */
  name: string;
  /** Shown to the payer and in your toyyibPay dashboard. */
  description: string;
  /** Amount in sen: 100 = RM1.00 */
  amountSen: number;
  reference: string;
  returnUrl: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
};

/** toyyibPay truncates long values, so trim to its documented field limits first. */
const LIMITS = { name: 30, description: 100, reference: 50 };

function clamp(value: string, max: number): string {
  return value.length <= max ? value : value.slice(0, max - 1) + "…";
}

export async function createBill(input: CreateBillInput): Promise<string> {
  const { secretKey, categoryCode } = credentials();

  const body = new URLSearchParams({
    userSecretKey: secretKey,
    categoryCode,
    billName: clamp(input.name, LIMITS.name),
    billDescription: clamp(input.description, LIMITS.description),
    billPriceSetting: "1", // fixed amount
    billPayorInfo: "1", // collect payer details
    billAmount: String(input.amountSen),
    billReturnUrl: input.returnUrl,
    billExternalReferenceNo: clamp(input.reference, LIMITS.reference),
    billTo: input.customerName,
    billEmail: input.customerEmail,
    billPhone: input.customerPhone,
    billPaymentChannel: "2", // FPX and card; wallets follow your dashboard settings
  });

  const res = await fetch(`${toyyibpayHost()}/index.php/api/createBill`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`toyyibPay rejected the request (HTTP ${res.status})`);
  }

  const raw = await res.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // toyyibPay returns a bare error string rather than JSON when a field is invalid.
    throw new Error(`toyyibPay error: ${raw.slice(0, 200)}`);
  }

  const billCode =
    Array.isArray(parsed) && parsed[0] && typeof parsed[0] === "object"
      ? (parsed[0] as { BillCode?: string }).BillCode
      : undefined;

  if (!billCode) {
    throw new Error(`toyyibPay did not return a bill code: ${raw.slice(0, 200)}`);
  }

  return billCode;
}

export function billPaymentUrl(billCode: string): string {
  return `${toyyibpayHost()}/${billCode}`;
}

export type BillTransaction = {
  status: "paid" | "pending" | "failed";
  reference: string;
  payerName: string;
  payerPhone: string;
};

type RawTransaction = {
  billpaymentStatus?: string;
  billExternalReferenceNo?: string;
  billTo?: string;
  billPhone?: string;
};

/**
 * The payer can edit the status in the return URL, so payment is confirmed only here,
 * server-side, against toyyibPay itself.
 */
export async function getBillTransaction(billCode: string): Promise<BillTransaction | null> {
  const { secretKey } = credentials();

  const res = await fetch(`${toyyibpayHost()}/index.php/api/getBillTransactions`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ userSecretKey: secretKey, billCode }),
    cache: "no-store",
  });

  if (!res.ok) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(await res.text());
  } catch {
    return null;
  }

  if (!Array.isArray(parsed) || parsed.length === 0) return null;
  const tx = parsed[0] as RawTransaction;

  const status =
    tx.billpaymentStatus === "1" ? "paid" : tx.billpaymentStatus === "3" ? "failed" : "pending";

  return {
    status,
    reference: tx.billExternalReferenceNo ?? "",
    payerName: tx.billTo ?? "",
    payerPhone: tx.billPhone ?? "",
  };
}
