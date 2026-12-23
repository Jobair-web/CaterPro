"use client";
import Link from "next/link";
import { useState } from "react";
import { Clock3, Eye, Receipt, Wallet } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import {
  asArray, bookingCustomerName, bookingId, bookingPaymentStatus, bookingStatus,
  bookingTitle, bookingTotal, idOf, personName, txAmount, txMethod, txStatus,
} from "@/lib/normalize";
import { formatBDT, formatDate, formatDateTime } from "@/lib/utils";
import type { Booking, Transaction } from "@/types";
import { TransactionSummary } from "@/components/booking-views";
import { DataTable, Td } from "@/components/data-table";
import { PageHeader, StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { Button, Card, EmptyState, ErrorState, Modal, Skeleton, TableSkeleton } from "@/components/ui";

export default function ManagerPayments() {
  const paymentsQuery = useApi<Transaction[]>("/api/manager/payments");
  const bookingsQuery = useApi<Booking[]>("/api/manager/bookings");
  const payments = asArray<Transaction>(paymentsQuery.data);
  const bookings = asArray<Booking>(bookingsQuery.data);
  const [details, setDetails] = useState<Transaction | null>(null);

  const received = payments.filter((t) => txStatus(t) === "Paid").reduce((s, t) => s + txAmount(t), 0) ||
    bookings.filter((b) => bookingPaymentStatus(b) === "Paid").reduce((s, b) => s + bookingTotal(b), 0);
  const awaiting = bookings.filter((b) => bookingStatus(b) === "Completed" && bookingPaymentStatus(b) !== "Paid");
  const awaitingTotal = awaiting.reduce((s, b) => s + bookingTotal(b), 0);
  const pendingTx = payments.filter((t) => txStatus(t) === "Pending");
  const loading = paymentsQuery.loading || bookingsQuery.loading;

  return (
    <div>
      <PageHeader title="Payments"
        description="Customers pay via SSLCommerz after their event is completed. Payments can never be marked Paid manually." />
      <div className="grid gap-4 sm:grid-cols-3">
        {loading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28" />) : (
          <>
            <StatCard label="Total received" icon={Wallet} value={formatBDT(received)} />
            <StatCard label="Awaiting payment" icon={Clock3} value={formatBDT(awaitingTotal)}
              hint={`${awaiting.length} completed event${awaiting.length === 1 ? "" : "s"}`} />
            <StatCard label="Pending transactions" icon={Receipt} value={pendingTx.length}
              hint="Gateway checkouts in progress" />
          </>
        )}
      </div>

      <h2 className="mt-8 mb-4 font-display text-2xl text-forest">Awaiting Payment</h2>
      {bookingsQuery.loading ? <TableSkeleton rows={3} /> :
        bookingsQuery.error ? <ErrorState message={bookingsQuery.error} onRetry={bookingsQuery.refetch} /> :
        awaiting.length === 0 ? (
          <EmptyState title="Nothing awaiting payment" description="Completed events waiting on customer payment will be listed here." />
        ) : (
          <div className="space-y-3">
            {awaiting.map((b) => (
              <Card key={bookingId(b)} className="flex flex-wrap items-center justify-between gap-3 border-amber-300 bg-amber-50 p-4">
                <div>
                  <p className="font-medium text-forest">{bookingTitle(b)}</p>
                  <p className="text-sm text-ink/60">{bookingCustomerName(b)} · {formatDate(b.eventDate)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status="Awaiting Payment" />
                  <span className="font-display text-xl text-forest">{formatBDT(bookingTotal(b))}</span>
                </div>
              </Card>
            ))}
          </div>
        )}

      <h2 className="mt-8 mb-4 font-display text-2xl text-forest">Transactions</h2>
      {paymentsQuery.loading ? <TableSkeleton /> :
        paymentsQuery.error ? <ErrorState message={paymentsQuery.error} onRetry={paymentsQuery.refetch} /> :
        payments.length === 0 ? (
          <EmptyState title="No transactions yet" description="SSLCommerz payments from your customers will appear here." />
        ) : (
          <DataTable headers={["Transaction", "Customer", "Date", "Method", "Amount", "Status", ""]} minWidth={820}>
            {payments.map((t) => (
              <tr key={idOf(t)} className="transition hover:bg-ivory/70">
                <Td className="font-medium text-forest">{t.transactionId || t.tranId || `#${idOf(t).slice(-8).toUpperCase()}`}</Td>
                <Td>{t.customerName || personName(t.customer ?? t.customerId, "Customer")}</Td>
                <Td>{formatDateTime(t.paidAt || t.createdAt)}</Td>
                <Td>{txMethod(t)}</Td>
                <Td className="font-semibold text-forest">{formatBDT(txAmount(t))}</Td>
                <Td><StatusBadge status={txStatus(t)} /></Td>
                <Td>
                  <Button size="sm" variant="outline" onClick={() => setDetails(t)}>
                    <Eye className="h-4 w-4" /> Details
                  </Button>
                </Td>
              </tr>
            ))}
          </DataTable>
        )}
      <p className="mt-5 text-sm text-ink/55">
        Need to nudge a customer? <Link href="/dashboard/manager/bookings" className="font-medium text-brass-dark hover:underline">Open Bookings</Link> to see their event details.
      </p>

      <Modal open={!!details} onClose={() => setDetails(null)} title="Transaction details">
        {details && <TransactionSummary tx={details} />}
      </Modal>
    </div>
  );
}
