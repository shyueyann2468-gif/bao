import { BUSINESS } from "@/data/menu";

export function formatPrice(cents: number): string {
  return `${BUSINESS.currencySymbol}${(cents / 100).toFixed(2)}`;
}

export type PickupDay = {
  value: string; // YYYY-MM-DD
  label: string;
};

export function getPickupDays(count = 3): PickupDay[] {
  const days: PickupDay[] = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const value = d.toISOString().slice(0, 10);
    const label =
      i === 0
        ? "Today"
        : i === 1
        ? "Tomorrow"
        : d.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    days.push({ value, label });
  }
  return days;
}

export function getPickupTimeSlots(): string[] {
  const slots: string[] = [];
  for (let hour = 11; hour <= 19; hour++) {
    for (const minute of [0, 30]) {
      if (hour === 19 && minute === 30) continue;
      const h12 = hour % 12 === 0 ? 12 : hour % 12;
      const ampm = hour < 12 ? "AM" : "PM";
      const mm = minute === 0 ? "00" : "30";
      slots.push(`${h12}:${mm} ${ampm}`);
    }
  }
  return slots;
}
