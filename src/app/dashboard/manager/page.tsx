"use client";
import Link from "next/link";
import { CalendarCheck2, Clock3, Package, Receipt, Wallet } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { asArray, bookingPaymentStatus, bookingStatus, bookingTotal } from "@/lib/normalize";
import { monthlySeries, popularFromBookings, statNum, statusSeries } from "@/lib/stats";
import { formatBDT } from "@/lib/utils";
import type { Booking, Stats, Transaction } from "@/types";
import { RevenueBarChart, StatusPieChart } from "@/components/charts";
import { PageHeader, StatCard } from "@/components/stat-card";
import { Button, Card, EmptyState, ErrorState, Skeleton } from "@/components/ui";

export default function ManagerOverview() {
  const stats = useApi<Stats>("/api/manager/stats");
  const bookingsQuery = useApi<Booking[]>("/api/manager/bookings");
  const paymentsQuery = useApi<Transaction[]>("/api/manager/payments");
  const bookings = asArray<Booking>(bookingsQuery.data);
  const payments = asArray<Transaction>(paymentsQuery.data);
  const loading = stats.loading || bookingsQuery.loading;
  const error = stats.error && bookingsQuery.error ? bookingsQuery.error : null;

  const awaitingBookings = bookings.filter((b) => bookingStatus(b) === "Completed" && bookingPaymentStatus(b) !== "Paid");
  const revenueReceived = statNum(stats.data, "revenueReceived", "totalRevenue", "revenue") ||
    bookings.filter((b) => bookingPaymentStatus(b) === "Paid").reduce((s, b) => s + bookingTotal(b), 0);
  const awaitingAmount = statNum(stats.data, "awaitingPayment", "pendingPayment") ||
    awaitingBookings.reduce((s, b) => s + bookingTotal(b), 0);
  const popular = stats.data?.popularPackages?.length
    ? stats.data.popularPackages.map((p) => ({
        title: p.title || p.name || "Package", bookings: Number(p.bookings ?? p.count ?? 0), revenue: Number(p.revenue ?? 0),
      }))
    : popularFromBookings(bookings);

  return (
    <div>
      <PageHeader title="Manager Overview" description="Revenue, bookings and your most-loved packages."
        action={<Link href="/dashboard/manager/packages"><Button>Manage packages</Button></Link>} />
      {error ? <ErrorState message={error} onRetry={() => { void stats.refetch(); void bookingsQuery.refetch(); }} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {loading ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />) : (
              <>
                <StatCard label="Revenue received" icon={Wallet} value={formatBDT(revenueReceived)}
                  hint="From completed & paid events" />
                <StatCard label="Awaiting payment" icon={Receipt} value={formatBDT(awaitingAmount)}
                  hint={`${awaitingBookings.length} completed event${awaitingBookings.length === 1 ? "" : "s"} unpaid`} />
                <StatCard label="Total bookings" icon={CalendarCheck2}
                  value={statNum(stats.data, "totalBookings") || bookings.length} />
                <StatCard label="Pending requests" icon={Clock3}
                  value={statNum(stats.data, "pendingBookings") || bookings.filter((b) => bookingStatus(b) === "Pending").length}
                  hint="Accept or reject from Bookings" />
              </>
            )}
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <Card className="p-6">
              <h2 className="mb-4 font-display text-2xl text-forest">Monthly revenue</h2>
              {loading ? <Skeleton className="h-72" /> :
                <RevenueBarChart data={monthlySeries(stats.data, bookings, payments)} />}
            </Card>
            <Card className="p-6">
              <h2 className="mb-4 font-display text-2xl text-forest">Bookings by status</h2>
              {loading ? <Skeleton className="h-56" /> :
                <StatusPieChart data={statusSeries(stats.data, bookings)} />}
            </Card>
          </div>
          <Card className="mt-6 p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl text-forest">Popular packages</h2>
              <Package className="h-5 w-5 text-brass" />
            </div>
            {loading ? <Skeleton className="h-40" /> : popular.length === 0 ? (
              <EmptyState title="No package performance yet"
                description="Once customers book your packages, the favourites will rank here."
                action={<Link href="/dashboard/manager/packages"><Button size="sm">Create a package</Button></Link>} />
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
                      {p.revenue > 0 && <> · <strong className="text-forest">{formatBDT(p.revenue)}</strong> received</>}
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
