"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Eye, Receipt, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiPatch, friendlyError } from "@/lib/api";
import {
  asArray, bookingId, bookingImage, bookingStatus, bookingTitle, bookingTotal,
  idOf, txAmount, txMethod, txStatus,
} from "@/lib/normalize";
import { cn, formatBDT, formatDate, formatDateTime } from "@/lib/utils";
import type { Booking, Transaction } from "@/types";
import { BookingMeta } from "@/components/booking-views";
import { DataTable, Td } from "@/components/data-table";
import { PageHeader } from "@/components/stat-card";
import { BookingStatusBadge, PaymentStatusBadge, StatusBadge } from "@/components/status-badge";
import { Button, Card, ConfirmDialog, EmptyState, ErrorState, TableSkeleton } from "@/components/ui";

export default function CustomerBookings() {
  const [tab, setTab] = useState<"bookings" | "payments">("bookings");
  const bookingsQuery = useApi<Booking[]>("/api/bookings/my");
  const paymentsQuery = useApi<Transaction[]>(tab === "payments" ? "/api/customer/payments" : null);
  const bookings = asArray<Booking>(bookingsQuery.data);
  const payments = asArray<Transaction>(paymentsQuery.data);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const cancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiPatch(`/api/bookings/${bookingId(cancelTarget)}/cancel`);
      toast.success("Booking cancelled.");
      setCancelTarget(null);
      await bookingsQuery.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not cancel this booking.")); }
    finally { setCancelling(false); }
  };

  return (
    <div>
      <PageHeader title="My Bookings" description="Track events, pay after completion, and review your history."
        action={<Link href="/dashboard/customer/packages"><Button>New booking</Button></Link>} />
      <div className="mb-6 inline-flex rounded-full border border-forest/15 bg-white p-1" role="tablist" aria-label="Bookings and payments">
        {([["bookings", "Bookings"], ["payments", "Payment History"]] as const).map(([value, label]) => (
          <button key={value} role="tab" aria-selected={tab === value} onClick={() => setTab(value)}
            className={cn("cursor-pointer rounded-full px-5 py-2 text-sm font-medium transition",
              tab === value ? "bg-forest text-ivory" : "text-forest hover:bg-forest/5")}>
            {label}
          </button>
        ))}
      </div>

      {tab === "bookings" ? (
        bookingsQuery.loading ? <TableSkeleton /> :
        bookingsQuery.error ? <ErrorState message={bookingsQuery.error} onRetry={bookingsQuery.refetch} /> :
        bookings.length === 0 ? (
          <EmptyState title="No bookings yet" description="When you book a catering package it will appear here."
            action={<Link href="/dashboard/customer/packages"><Button>Browse packages</Button></Link>} />
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <Card key={bookingId(b)} className="flex flex-col gap-4 p-4 transition-shadow hover:shadow-lift sm:flex-row sm:items-center sm:p-5">
                <span className="relative h-28 w-full shrink-0 overflow-hidden rounded-2xl sm:h-24 sm:w-36">
                  <Image src={bookingImage(b)} alt="" fill sizes="144px" className="object-cover" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-[22px] text-forest">{bookingTitle(b)}</h2>
                    <BookingStatusBadge booking={b} />
                    <PaymentStatusBadge booking={b} />
                  </div>
                  <div className="mt-1.5"><BookingMeta booking={b} /></div>
                  <p className="mt-1.5 text-sm text-ink/60">
                    {b.eventType || "Event"} · {formatDate(b.eventDate)} · Total <strong className="text-forest">{formatBDT(bookingTotal(b))}</strong>
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link href={`/dashboard/customer/bookings/${bookingId(b)}`}>
                    <Button size="sm" variant="outline"><Eye className="h-4 w-4" /> View</Button>
                  </Link>
                  {bookingStatus(b) === "Pending" && (
                    <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50"
                      onClick={() => setCancelTarget(b)}>
                      <XCircle className="h-4 w-4" /> Cancel
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )
      ) : (
        paymentsQuery.loading ? <TableSkeleton /> :
        paymentsQuery.error ? <ErrorState message={paymentsQuery.error} onRetry={paymentsQuery.refetch} /> :
        payments.length === 0 ? (
          <EmptyState title="No payments yet"
            description="Payments appear here after you pay for a completed event. Nothing is charged in advance." />
        ) : (
          <DataTable headers={["Transaction", "Date", "Method", "Amount", "Status"]} minWidth={640}>
            {payments.map((t) => (
              <tr key={idOf(t)} className="transition hover:bg-ivory/70">
                <Td className="font-medium text-forest">
                  <span className="flex items-center gap-2"><Receipt className="h-4 w-4 text-brass" />
                    {t.transactionId || t.tranId || `#${idOf(t).slice(-8).toUpperCase()}`}</span>
                </Td>
                <Td>{formatDateTime(t.paidAt || t.createdAt)}</Td>
                <Td>{txMethod(t)}</Td>
                <Td className="font-semibold text-forest">{formatBDT(txAmount(t))}</Td>
                <Td><StatusBadge status={txStatus(t)} /></Td>
              </tr>
            ))}
          </DataTable>
        )
      )}

      <ConfirmDialog open={!!cancelTarget} danger loading={cancelling}
        title="Cancel this booking?"
        description={cancelTarget ? `“${bookingTitle(cancelTarget)}” on ${formatDate(cancelTarget.eventDate)} will be cancelled. This cannot be undone.` : undefined}
        confirmLabel="Yes, cancel booking" onConfirm={cancel} onClose={() => setCancelTarget(null)} />
    </div>
  );
}
