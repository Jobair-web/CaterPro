"use client";
import Image from "next/image";
import Link from "next/link";
import { CalendarCheck2, Clock3, Heart, Receipt, Wallet } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import { useSession } from "@/lib/auth-client";
import { asArray, bookingId, bookingImage, bookingPaymentStatus, bookingStatus, bookingTitle, bookingTotal } from "@/lib/normalize";
import { monthlySeries, statNum } from "@/lib/stats";
import { formatBDT } from "@/lib/utils";
import type { Booking, Stats } from "@/types";
import { BookingMeta } from "@/components/booking-views";
import { BookingsLineChart } from "@/components/charts";
import { PageHeader, StatCard } from "@/components/stat-card";
import { BookingStatusBadge } from "@/components/status-badge";
import { Button, Card, EmptyState, ErrorState, Skeleton, TableSkeleton } from "@/components/ui";

export default function CustomerOverview() {
  const { data: session } = useSession();
  const stats = useApi<Stats>("/api/customer/stats");
  const bookingsQuery = useApi<Booking[]>("/api/bookings/my");
  const bookings = asArray<Booking>(bookingsQuery.data ?? stats.data?.recentBookings);
  const awaiting = bookings.filter((b) => bookingStatus(b) === "Completed" && bookingPaymentStatus(b) !== "Paid");
  const upcoming = bookings.filter((b) => ["Pending", "Confirmed", "Preparation", "In Progress"].includes(bookingStatus(b)));
  const spent = statNum(stats.data, "totalSpent", "totalPaid") ||
    bookings.filter((b) => bookingPaymentStatus(b) === "Paid").reduce((s, b) => s + bookingTotal(b), 0);
  const loading = stats.loading || bookingsQuery.loading;
  const error = stats.error && bookingsQuery.error ? bookingsQuery.error : null;

  return (
    <div>
      <PageHeader title={`Assalamu alaikum${session?.user?.name ? `, ${session.user.name.split(" ")[0]}` : ""}`}
        description="Your events, bookings and payments at a glance."
        action={<Link href="/dashboard/customer/packages"><Button>Book catering</Button></Link>} />
      {error ? <ErrorState message={error} onRetry={() => { void stats.refetch(); void bookingsQuery.refetch(); }} /> : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {loading ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />) : (
              <>
                <StatCard label="Total bookings" icon={CalendarCheck2}
                  value={statNum(stats.data, "totalBookings") || bookings.length} />
                <StatCard label="Upcoming events" icon={Clock3}
                  value={statNum(stats.data, "upcomingBookings", "pendingBookings", "confirmedBookings") || upcoming.length}
                  hint="Pending, confirmed & in preparation" />
                <StatCard label="Awaiting payment" icon={Receipt}
                  value={formatBDT(awaiting.reduce((s, b) => s + bookingTotal(b), 0))}
                  hint={`${awaiting.length} completed event${awaiting.length === 1 ? "" : "s"} to pay`} />
                <StatCard label="Total spent" icon={Wallet} value={formatBDT(spent)} hint="Paid after completed events" />
              </>
            )}
          </div>

          {awaiting.length > 0 && (
            <Card className="mt-6 border-amber-300 bg-amber-50 p-5">
              <h2 className="font-display text-2xl text-amber-950">Awaiting Payment</h2>
              <p className="mt-1 text-sm text-amber-900/75">
                Your event{awaiting.length > 1 ? "s are" : " is"} complete — thank you! Please complete payment to close the booking.
              </p>
              <ul className="mt-4 space-y-3">
                {awaiting.map((b) => (
                  <li key={bookingId(b)} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3.5">
                    <span className="font-medium text-forest">{bookingTitle(b)} · {formatBDT(bookingTotal(b))}</span>
                    <Link href={`/dashboard/customer/bookings/${bookingId(b)}`}><Button size="sm" variant="brass">Pay now</Button></Link>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
            <Card className="p-6">
              <h2 className="mb-4 font-display text-2xl text-forest">Booking activity</h2>
              {loading ? <Skeleton className="h-72" /> :
                <BookingsLineChart data={monthlySeries(stats.data, bookings)} />}
            </Card>
            <Card className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-display text-2xl text-forest">Recent bookings</h2>
                <Link href="/dashboard/customer/bookings" className="text-sm font-medium text-brass-dark hover:underline">View all</Link>
              </div>
              {loading ? <TableSkeleton rows={4} /> : bookings.length === 0 ? (
                <EmptyState title="No bookings yet" description="Your first celebration is one menu away."
                  action={<Link href="/dashboard/customer/packages"><Button size="sm">Browse packages</Button></Link>} />
              ) : (
                <ul className="space-y-3">
                  {bookings.slice(0, 5).map((b) => (
                    <li key={bookingId(b)}>
                      <Link href={`/dashboard/customer/bookings/${bookingId(b)}`}
                        className="flex items-center gap-3.5 rounded-2xl bg-ivory p-3 transition hover:bg-ivory-dark/60">
                        <span className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl">
                          <Image src={bookingImage(b)} alt="" fill sizes="64px" className="object-cover" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-medium text-forest">{bookingTitle(b)}</span>
                          <BookingMeta booking={b} />
                        </span>
                        <BookingStatusBadge booking={b} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <Link href="/dashboard/customer/wishlist"
                className="mt-5 flex items-center gap-2 text-sm font-medium text-forest transition hover:text-brass-dark">
                <Heart className="h-4.5 w-4.5 text-red-600" /> View your wishlist
              </Link>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
