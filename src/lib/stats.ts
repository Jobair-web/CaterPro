import type { Booking, Stats, Transaction } from "@/types";
import { bookingGuests, bookingPaymentStatus, bookingStatus, bookingTitle, bookingTotal, num, txAmount, txStatus } from "./normalize";

export function statNum(stats: Stats | null, ...keys: string[]): number {
  if (!stats) return 0;
  for (const k of keys) if (stats[k] !== undefined && stats[k] !== null) return num(stats[k]);
  return 0;
}
export function monthlySeries(
  stats: Stats | null,
  bookings: Booking[],
  transactions: Transaction[] = [],
): { month: string; revenue: number; bookings: number }[] {
  if (stats?.monthlyRevenue?.length) {
    return stats.monthlyRevenue.map((m) => ({
      month: m.label || String(m.month), revenue: num(m.revenue),
      bookings: num(m.bookings ?? m.transactions),
    }));
  }
  const map = new Map<string, { month: string; revenue: number; bookings: number; sort: number }>();
  const bucket = (iso?: string) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!map.has(key)) {
      map.set(key, {
        month: d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" }),
        revenue: 0, bookings: 0, sort: d.getFullYear() * 12 + d.getMonth(),
      });
    }
    return map.get(key)!;
  };
  for (const b of bookings) {
    const entry = bucket(b.eventDate || b.createdAt);
    if (!entry) continue;
    entry.bookings += 1;
    if (bookingPaymentStatus(b) === "Paid") entry.revenue += bookingTotal(b);
  }
  for (const t of transactions) {
    if (txStatus(t) !== "Paid") continue;
    const entry = bucket(t.paidAt || t.createdAt);
    if (entry && bookings.length === 0) entry.revenue += txAmount(t);
  }
  return [...map.values()].sort((a, b) => a.sort - b.sort).slice(-12)
    .map(({ month, revenue, bookings: count }) => ({ month, revenue, bookings: count }));
}
export function statusSeries(stats: Stats | null, bookings: Booking[]): { status: string; count: number }[] {
  const raw = stats?.bookingsByStatus ?? stats?.statusDistribution ?? stats?.statusBreakdown;
  if (Array.isArray(raw) && raw.length) {
    return raw.map((r) => ({
      status: r.status === "Completed" ? "Completed / Awaiting Payment" : r.status,
      count: num(r.count),
    }));
  }
  if (raw && typeof raw === "object" && Object.keys(raw).length) {
    return Object.entries(raw).map(([status, count]) => ({ status, count: num(count) }));
  }
  const map = new Map<string, number>();
  for (const b of bookings) {
    const label = bookingStatus(b) === "Completed" && bookingPaymentStatus(b) !== "Paid"
      ? "Awaiting Payment" : bookingStatus(b);
    map.set(label, (map.get(label) ?? 0) + 1);
  }
  return [...map.entries()].map(([status, count]) => ({ status, count }));
}
export function popularFromBookings(bookings: Booking[]) {
  const map = new Map<string, { title: string; bookings: number; revenue: number; guests: number }>();
  for (const b of bookings) {
    const title = bookingTitle(b);
    const entry = map.get(title) ?? { title, bookings: 0, revenue: 0, guests: 0 };
    entry.bookings += 1; entry.guests += bookingGuests(b);
    if (bookingPaymentStatus(b) === "Paid") entry.revenue += bookingTotal(b);
    map.set(title, entry);
  }
  return [...map.values()].sort((a, b) => b.bookings - a.bookings).slice(0, 5);
}
