"use client";
import { useMemo, useState } from "react";
import { Eye, Flag, RotateCcw, Search, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiPatch, friendlyError } from "@/lib/api";
import {
  asArray, bookingCustomerName, bookingId, bookingManagerName, bookingTitle, bookingTotal, idOf,
} from "@/lib/normalize";
import { formatBDT, formatDate } from "@/lib/utils";
import { BOOKING_STATUSES, type Booking, type User } from "@/types";
import { BookingSummary } from "@/components/booking-views";
import { DataTable, Td } from "@/components/data-table";
import { PageHeader } from "@/components/stat-card";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/status-badge";
import { Badge, Button, ConfirmDialog, EmptyState, ErrorState, Input, Label, Modal, Select, TableSkeleton } from "@/components/ui";

export default function AdminBookings() {
  const [customerName, setCustomerName] = useState("");
  const [managerId, setManagerId] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [bookingStatus, setBookingStatus] = useState("");
  const [applied, setApplied] = useState("");
  const managersQuery = useApi<User[]>("/api/admin/managers");
  const managers = asArray<User>(managersQuery.data);
  const query = useApi<Booking[]>(`/api/admin/bookings${applied ? `?${applied}` : ""}`);
  const bookings = asArray<Booking>(query.data);
  const [details, setDetails] = useState<Booking | null>(null);
  const [confirm, setConfirm] = useState<{ booking: Booking; action: "flag" | "cancel" } | null>(null);
  const [acting, setActing] = useState(false);

  const applyFilters = () => {
    const params = new URLSearchParams();
    if (customerName.trim()) params.set("customerName", customerName.trim());
    if (managerId) params.set("managerId", managerId);
    if (eventDate) params.set("eventDate", eventDate);
    if (paymentStatus) params.set("paymentStatus", paymentStatus);
    if (bookingStatus) params.set("bookingStatus", bookingStatus);
    setApplied(params.toString());
  };
  const clearFilters = () => {
    setCustomerName(""); setManagerId(""); setEventDate("");
    setPaymentStatus(""); setBookingStatus(""); setApplied("");
  };
  const reported = useMemo(
    () => bookings.filter((b) => b.reportedIssue || b.report?.issue || b.isFlagged || b.flagged),
    [bookings]);

  const act = async () => {
    if (!confirm) return;
    setActing(true);
    try {
      await apiPatch(`/api/admin/bookings/${bookingId(confirm.booking)}`, { action: confirm.action });
      toast.success(confirm.action === "flag" ? "Booking flagged for review." : "Booking cancelled by admin.");
      setConfirm(null);
      await query.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not update the booking.")); }
    finally { setActing(false); }
  };

  return (
    <div>
      <PageHeader title="All Bookings" description="Search, filter, review reported issues, flag or cancel bookings." />
      <div className="mb-6 rounded-2xl border border-forest/10 bg-white p-4 shadow-card sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div>
            <Label htmlFor="flt-customer">Customer name</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-ink/40" />
              <Input id="flt-customer" value={customerName} onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Search customer…" className="pl-10" />
            </div>
          </div>
          <div>
            <Label htmlFor="flt-manager">Manager</Label>
            <Select id="flt-manager" value={managerId} onChange={(e) => setManagerId(e.target.value)}>
              <option value="">All managers</option>
              {managers.map((m) => (
                <option key={idOf(m)} value={idOf(m)}>{m.businessProfile?.businessName || m.name}</option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="flt-date">Event date</Label>
            <Input id="flt-date" type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="flt-payment">Payment status</Label>
            <Select id="flt-payment" value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)}>
              <option value="">All payments</option>
              {["Pending", "Paid", "Failed", "Refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </div>
          <div>
            <Label htmlFor="flt-status">Booking status</Label>
            <Select id="flt-status" value={bookingStatus} onChange={(e) => setBookingStatus(e.target.value)}>
              <option value="">All statuses</option>
              {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s === "Completed" ? "Completed / Awaiting Payment" : s}</option>)}
            </Select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button onClick={applyFilters}><Search className="h-4 w-4" /> Apply filters</Button>
          <Button variant="outline" onClick={clearFilters}><RotateCcw className="h-4 w-4" /> Clear</Button>
          {reported.length > 0 && (
            <Badge tone="red" className="self-center">{reported.length} reported / flagged</Badge>
          )}
        </div>
      </div>

      {query.loading ? <TableSkeleton /> :
        query.error ? <ErrorState message={query.error} onRetry={query.refetch} /> :
        bookings.length === 0 ? (
          <EmptyState title="No bookings match" description="Adjust the filters or clear them to see every booking."
            action={<Button onClick={clearFilters}>Clear filters</Button>} />
        ) : (
          <DataTable headers={["Package", "Customer", "Manager", "Event date", "Total", "Status", "Payment", "Actions"]} minWidth={1040}>
            {bookings.map((b) => {
              const issue = b.reportedIssue || b.report?.issue;
              return (
                <tr key={bookingId(b)} className="transition hover:bg-ivory/70">
                  <Td className="font-medium text-forest">
                    {bookingTitle(b)}
                    {issue && <span className="mt-1 block max-w-56 truncate text-xs font-normal text-red-700">⚠ {issue}</span>}
                    {(b.isFlagged || b.flagged) && <Badge tone="red" className="ml-2">Flagged</Badge>}
                  </Td>
                  <Td>{bookingCustomerName(b)}</Td>
                  <Td>{bookingManagerName(b)}</Td>
                  <Td>{formatDate(b.eventDate)}</Td>
                  <Td className="font-semibold text-forest">{formatBDT(bookingTotal(b))}</Td>
                  <Td><BookingStatusBadge booking={b} /></Td>
                  <Td><PaymentStatusBadge booking={b} /></Td>
                  <Td>
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => setDetails(b)}>
                        <Eye className="h-4 w-4" /> Details
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirm({ booking: b, action: "flag" })}>
                        <Flag className="h-4 w-4 text-brass" /> Flag
                      </Button>
                      <Button size="sm" variant="ghost" className="text-red-700 hover:bg-red-50"
                        onClick={() => setConfirm({ booking: b, action: "cancel" })}>
                        <XCircle className="h-4 w-4" /> Cancel
                      </Button>
                    </div>
                  </Td>
                </tr>
              );
            })}
          </DataTable>
        )}

      <Modal open={!!details} onClose={() => setDetails(null)} wide title="Booking details">
        {details && <BookingSummary booking={details} showCustomer showManager />}
      </Modal>
      <ConfirmDialog open={!!confirm} loading={acting} danger={confirm?.action === "cancel"}
        title={confirm?.action === "flag" ? "Flag this booking?" : "Cancel this booking?"}
        description={confirm
          ? confirm.action === "flag"
            ? `“${bookingTitle(confirm.booking)}” will be flagged for admin review.`
            : `“${bookingTitle(confirm.booking)}” for ${bookingCustomerName(confirm.booking)} will be cancelled and both parties notified.`
          : undefined}
        confirmLabel={confirm?.action === "flag" ? "Yes, flag booking" : "Yes, cancel booking"}
        onConfirm={act} onClose={() => setConfirm(null)} />
    </div>
  );
}
