"use client";
import Link from "next/link";
import { CalendarCheck2, Package, Receipt, Store, Users, Wallet } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { asArray, bookingPaymentStatus, bookingStatus, bookingTotal } from "@/lib/normalize";
import { monthlySeries, popularFromBookings, statNum, statusSeries } from "@/lib/stats";
import { formatBDT } from "@/lib/utils";
import type { Booking, Stats } from "@/types";
import { RevenueBarChart, StatusPieChart } from "@/components/charts";
import { PageHeader, StatCard } from "@/components/stat-card";
import { Button, Card, EmptyState, ErrorState, Skeleton } from "@/components/ui";

export default function AdminOverview() {
  const stats = useApi<Stats>("/api/admin/stats");
  const bookingsQuery = useApi<Booking[]>("/api/admin/bookings");
  const bookings = asArray<Booking>(bookingsQuery.data);
  const loading = stats.loading || bookingsQuery.loading;
  const error = stats.error && bookingsQuery.error ? bookingsQuery.error : null;
  const awaiting = bookings.filter((b) => bookingStatus(b) === "Completed" && bookingPaymentStatus(b) !== "Paid");
  const revenue = statNum(stats.data, "totalRevenue", "revenue", "revenueReceived", "platformRevenue") ||
    bookings.filter((b) => bookingPaymentStatus(b) === "Paid").reduce((s, b) => s + bookingTotal(b), 0);
  const popular = stats.data?.popularPackages?.length
    ? stats.data.popularPackages.map((p) => ({
        title: p.title || p.name || "Package", bookings: Number(p.bookings ?? p.count ?? 0), revenue: Number(p.revenue ?? 0),
      }))
    : popularFromBookings(bookings);

  return (
    <div>
      <PageHeader title="Platform Overview" description="The whole CaterPro marketplace at a glance."
        action={<Link href="/dashboard/admin/transactions"><Button>View transactions</Button></Link>} />
      {error ? <ErrorState message={error} onRetry={() => { void stats.refetch(); void bookingsQuery.refetch(); }} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {loading ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />) : (
              <>
                <StatCard label="Platform revenue" icon={Wallet} value={formatBDT(revenue)} hint="Paid after completed events" />
                <StatCard label="Awaiting payment" icon={Receipt}
                  value={formatBDT(statNum(stats.data, "awaitingPayment", "pendingPayment") || awaiting.reduce((s, b) => s + bookingTotal(b), 0))}
                  hint={`${awaiting.length} completed event${awaiting.length === 1 ? "" : "s"} unpaid`} />
                <StatCard label="Total bookings" icon={CalendarCheck2}
                  value={statNum(stats.data, "totalBookings") || bookings.length} />
                <StatCard label="Customers" icon={Users}
                  value={statNum(stats.data, "totalCustomers", "totalUsers")} />
                <StatCard label="Managers" icon={Store}
                  value={statNum(stats.data, "totalManagers")} hint="Catering partners" />
                <StatCard label="Packages" icon={Package}
                  value={statNum(stats.data, "totalPackages")} hint="Published menus" />
              </>
            )}
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <Card className="p-6">
              <h2 className="mb-4 font-display text-2xl text-forest">Monthly platform revenue</h2>
              {loading ? <Skeleton className="h-72" /> :
                <RevenueBarChart data={monthlySeries(stats.data, bookings)} />}
            </Card>
            <Card className="p-6">
              <h2 className="mb-4 font-display text-2xl text-forest">Bookings by status</h2>
              {loading ? <Skeleton className="h-56" /> :
                <StatusPieChart data={statusSeries(stats.data, bookings)} />}
            </Card>
          </div>
          <Card className="mt-6 p-6">
            <h2 className="mb-4 font-display text-2xl text-forest">Most booked packages</h2>
            {loading ? <Skeleton className="h-40" /> : popular.length === 0 ? (
              <EmptyState title="No bookings yet" description="Platform-wide package rankings will appear here." />
            ) : (
              <ul className="divide-y divide-forest/8">
                {popular.map((p, i) => (
                  <li key={`${p.title}-${i}`} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
                    <span className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brass/15 font-display text-lg text-brass-dark">{i + 1}</span>
                      <span className="font-medium text-forest">{p.title}</span>
                    </span>
                    <span className="text-sm text-ink/65">
                      {p.bookings} booking{p.bookings === 1 ? "" : "s"}
                      {p.revenue > 0 && <> · <strong className="text-forest">{formatBDT(p.revenue)}</strong></>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
