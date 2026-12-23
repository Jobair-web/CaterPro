"use client";
import { useState } from "react";
import { Clock3, Eye, Receipt, Wallet } from "lucide-react";
import { useApi } from "@/hooks/use-api";
import {
  asArray, bookingCustomerName, bookingId, bookingManagerName, bookingPaymentStatus,
  bookingStatus, bookingTitle, bookingTotal, idOf, personName, txAmount, txMethod, txStatus,
} from "@/lib/normalize";
import { formatBDT, formatDate, formatDateTime } from "@/lib/utils";
import type { Booking, Transaction } from "@/types";
import { TransactionSummary } from "@/components/booking-views";
import { DataTable, Td } from "@/components/data-table";
import { PageHeader, StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { Button, Card, EmptyState, ErrorState, Modal, Select, Skeleton, TableSkeleton } from "@/components/ui";

const STATUSES = ["Pending", "Paid", "Failed", "Refunded"];
export default function AdminTransactions() {
  const [status, setStatus] = useState("");
  const query = useApi<Transaction[]>(`/api/admin/transactions${status ? `?status=${encodeURIComponent(status)}` : ""}`);
  const bookingsQuery = useApi<Booking[]>("/api/admin/bookings");
  const transactions = asArray<Transaction>(query.data);
  const bookings = asArray<Booking>(bookingsQuery.data);
  const [details, setDetails] = useState<Transaction | null>(null);

  const awaiting = bookings.filter((b) => bookingStatus(b) === "Completed" && bookingPaymentStatus(b) !== "Paid");
  const totalRevenue = transactions.filter((t) => txStatus(t) === "Paid").reduce((s, t) => s + txAmount(t), 0);

  return (
    <div>
      <PageHeader title="Transactions" description="Every SSLCommerz payment across the platform."
        action={(
          <Select value={status} onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by transaction status" className="w-52">
            <option value="">All states</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        )} />
      <div className="grid gap-4 sm:grid-cols-3">
        {query.loading || bookingsQuery.loading ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28" />) : (
          <>
            <StatCard label="Total platform revenue" icon={Wallet} value={formatBDT(totalRevenue)}
              hint={status && status !== "Paid" ? "Paid transactions in current filter" : "From paid transactions"} />
            <StatCard label="Awaiting payment" icon={Clock3}
              value={formatBDT(awaiting.reduce((s, b) => s + bookingTotal(b), 0))}
              hint={`${awaiting.length} completed event${awaiting.length === 1 ? "" : "s"} unpaid`} />
            <StatCard label="Transactions shown" icon={Receipt} value={transactions.length}
              hint={status ? `Status: ${status}` : "All states"} />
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
                  <p className="text-sm text-ink/60">
                    {bookingCustomerName(b)} → {bookingManagerName(b)} · {formatDate(b.eventDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status="Awaiting Payment" />
                  <span className="font-display text-xl text-forest">{formatBDT(bookingTotal(b))}</span>
                </div>
              </Card>
            ))}
          </div>
        )}

      <h2 className="mt-8 mb-4 font-display text-2xl text-forest">All transactions</h2>
      {query.loading ? <TableSkeleton /> :
        query.error ? <ErrorState message={query.error} onRetry={query.refetch} /> :
        transactions.length === 0 ? (
          <EmptyState title="No transactions found"
            description={status ? `No ${status.toLowerCase()} transactions right now.` : "Payments will appear here after completed events are paid."}
            action={status ? <Button onClick={() => setStatus("")}>Show all states</Button> : undefined} />
        ) : (
          <DataTable headers={["Transaction", "Customer", "Manager", "Date", "Amount", "Method", "Status", ""]} minWidth={980}>
            {transactions.map((t) => (
              <tr key={idOf(t)} className="transition hover:bg-ivory/70">
                <Td className="font-medium text-forest">{t.transactionId || t.tranId || `#${idOf(t).slice(-8).toUpperCase()}`}</Td>
                <Td>{t.customerName || personName(t.customer ?? t.customerId, "Customer")}</Td>
                <Td>{t.managerName || personName(t.manager ?? t.managerId, "—")}</Td>
                <Td>{formatDateTime(t.paidAt || t.createdAt)}</Td>
                <Td className="font-semibold text-forest">{formatBDT(txAmount(t))}</Td>
                <Td>{txMethod(t)}</Td>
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

      <Modal open={!!details} onClose={() => setDetails(null)} title="Transaction details">
        {details && <TransactionSummary tx={details} />}
      </Modal>
    </div>
  );
}
