import { Badge } from "./ui";
import { bookingPaymentStatus, bookingStatus, isAwaitingPayment } from "@/lib/normalize";
import type { Booking } from "@/types";

const toneFor = (status: string) => {
  switch (status) {
    case "Completed": case "Paid": case "Confirmed": return "green" as const;
    case "Awaiting Payment": case "Preparation": case "In Progress": return "amber" as const;
    case "Rejected": case "Cancelled": case "Failed": return "red" as const;
    case "Refunded": return "blue" as const;
    default: return "brass" as const;
  }
};
export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={toneFor(status)}>{status}</Badge>;
}
/** Booking status; Completed + unpaid always reads "Awaiting Payment". */
export function BookingStatusBadge({ booking }: { booking: Booking }) {
  const label = isAwaitingPayment(booking) ? "Awaiting Payment" : bookingStatus(booking);
  return <StatusBadge status={label} />;
}
export function PaymentStatusBadge({ booking }: { booking: Booking }) {
  return <StatusBadge status={bookingPaymentStatus(booking)} />;
}
