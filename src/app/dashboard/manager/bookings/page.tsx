"use client";
import { useState } from "react";
import { Check, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiPatch, friendlyError } from "@/lib/api";
import {
  asArray, bookingCustomerName, bookingGuests, bookingId, bookingStatus, bookingTitle, bookingTotal,
} from "@/lib/normalize";
import { formatBDT, formatDate } from "@/lib/utils";
import { BOOKING_STATUSES, type Booking } from "@/types";
import { BookingSummary } from "@/components/booking-views";
import { DataTable, Td } from "@/components/data-table";
import { PageHeader } from "@/components/stat-card";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { Button, ConfirmDialog, EmptyState, ErrorState, Modal, Select, TableSkeleton } from "@/components/ui";

export default function ManagerBookings() {
  const [statusFilter, setStatusFilter] = useState("");
  const query = useApi<Booking[]>(`/api/manager/bookings${statusFilter ? `?status=${encodeURIComponent(statusFilter)}` : ""}`);
  const bookings = asArray<Booking>(query.data);
  const [details, setDetails] = useState<Booking | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);

  const setStatus = async (booking: Booking, status: string, success: string) => {
    setActingId(bookingId(booking));
    try {
      await apiPatch(`/api/bookings/${bookingId(booking)}/status`, { status });
      toast.success(success);
      setRejectTarget(null);
      await query.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not update the booking.")); }
    finally { setActingId(null); }
  };

  return (
    <div>
      <PageHeader title="Bookings" description="Accept or reject requests. Prices are locked in the booking snapshot and cannot be edited."
        action={(
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status" className="w-52">
            <option value="">All statuses</option>
            {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s === "Completed" ? "Completed / Awaiting Payment" : s}</option>)}
          </Select>
        )} />
      {query.loading ? <TableSkeleton /> :
        query.error ? <ErrorState message={query.error} onRetry={query.refetch} /> :
        bookings.length === 0 ? (
          <EmptyState title="No bookings here"
            description={statusFilter ? `No bookings with status “${statusFilter}” right now.` : "New customer requests will appear here."}
            action={statusFilter ? <Button onClick={() => setStatusFilter("")}>Clear filter</Button> : undefined} />
        ) : (
          <DataTable headers={["Package", "Customer", "Event", "Guests", "Total", "Status", "Payment", "Actions"]} minWidth={920}>
            {bookings.map((b) => (
              <tr key={bookingId(b)} className="transition hover:bg-ivory/70">
                <Td className="font-medium text-forest">{bookingTitle(b)}</Td>
                <Td>{bookingCustomerName(b)}</Td>
                <Td>{b.eventType || "Event"} · {formatDate(b.eventDate)}</Td>
                <Td>{bookingGuests(b)}</Td>
                <Td className="font-semibold text-forest">{formatBDT(bookingTotal(b))}</Td>
                <Td><BookingStatusBadge booking={b} /></Td>
                <Td><PaymentStatusBadge booking={b} /></Td>
                <Td>
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="outline" onClick={() => setDetails(b)}>
                      <Eye className="h-4 w-4" /> Details
                    </Button>
                    {bookingStatus(b) === "Confirmed" && (
  <Button size="sm" loading={actingId === bookingId(b)}
    onClick={() => setStatus(b, "Preparation", "Booking moved to Preparation.")}>
    Start preparation
  </Button>
)}
{bookingStatus(b) === "Preparation" && (
  <Button size="sm" loading={actingId === bookingId(b)}
    onClick={() => setStatus(b, "In Progress", "Booking is now In Progress.")}>
    Start event
  </Button>
)}
{bookingStatus(b) === "In Progress" && (
  <Button size="sm" loading={actingId === bookingId(b)}
    onClick={() => setStatus(b, "Completed", "Booking completed — payment is now open for the customer.")}>
    Mark completed
  </Button>
)}
                    {bookingStatus(b) === "Pending" && (
                      <>
                        <Button size="sm" loading={actingId === bookingId(b)}
                          onClick={() => setStatus(b, "Confirmed", "Booking accepted — the customer has been notified.")}>
                          <Check className="h-4 w-4" /> Accept
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50"
                          disabled={actingId === bookingId(b)} onClick={() => setRejectTarget(b)}>
                          <X className="h-4 w-4" /> Reject
                        </Button>
                      </>
                    )}
                  </div>
                </Td>
              </tr>
            ))}
          </DataTable>
        )}

      <Modal open={!!details} onClose={() => setDetails(null)} wide title="Booking details">
        {details && <BookingSummary booking={details} showCustomer />}
      </Modal>
      <ConfirmDialog open={!!rejectTarget} danger loading={actingId === (rejectTarget ? bookingId(rejectTarget) : "")}
        title="Reject this booking?"
        description={rejectTarget ? `${bookingCustomerName(rejectTarget)}'s request for “${bookingTitle(rejectTarget)}” will be rejected and they will be notified.` : undefined}
        confirmLabel="Yes, reject booking"
        onConfirm={() => rejectTarget && setStatus(rejectTarget, "Rejected", "Booking rejected.")}
        onClose={() => setRejectTarget(null)} />
    </div>
  );
}
