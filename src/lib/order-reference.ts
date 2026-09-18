/**
 * toyyibPay has no metadata field, so the order's pickup slot and total ride along in
 * billExternalReferenceNo. toyyibPay stores and returns it, so what comes back is what
 * we sent — unlike the redirect query string, which the payer can edit.
 *
 * Shape: BH-<epochSeconds>-<YYYYMMDD>-<HHMM>-<totalSen>
 */

export type OrderReference = {
  pickupDate: string; // YYYY-MM-DD
  pickupTime: string; // e.g. "2:00 PM"
  totalSen: number;
};

function to24Hour(time: string): string | null {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(time.trim());
  if (!match) return null;
  const minutes = match[2];
  const meridiem = match[3].toUpperCase();
  let hours = Number(match[1]) % 12;
  if (meridiem === "PM") hours += 12;
  return `${String(hours).padStart(2, "0")}${minutes}`;
}

function to12Hour(hhmm: string): string {
  const hours = Number(hhmm.slice(0, 2));
  const minutes = hhmm.slice(2, 4);
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${minutes} ${hours < 12 ? "AM" : "PM"}`;
}

export function encodeOrderReference(order: OrderReference): string | null {
  const time = to24Hour(order.pickupTime);
  if (!time || !/^\d{4}-\d{2}-\d{2}$/.test(order.pickupDate)) return null;
  const date = order.pickupDate.replace(/-/g, "");
  return `BH-${Math.floor(Date.now() / 1000)}-${date}-${time}-${order.totalSen}`;
}

export function decodeOrderReference(reference: string): OrderReference | null {
  const match = /^BH-\d+-(\d{4})(\d{2})(\d{2})-(\d{4})-(\d+)$/.exec(reference);
  if (!match) return null;
  return {
    pickupDate: `${match[1]}-${match[2]}-${match[3]}`,
    pickupTime: to12Hour(match[4]),
    totalSen: Number(match[5]),
  };
}
