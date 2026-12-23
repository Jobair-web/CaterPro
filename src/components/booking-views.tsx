"use client";
import Image from "next/image";
import { CalendarDays, MapPin, Users } from "lucide-react";
import type { Booking, Transaction } from "@/types";
import { MENU_CATEGORIES } from "@/types";
import {
  bookingCustomerName, bookingGuests, bookingId, bookingImage, bookingManagerName,
  bookingMenu, bookingPricePerPerson, bookingTitle, bookingTotal, idOf, personName,
  txAmount, txMethod, txStatus,
} from "@/lib/normalize";
import { formatBDT, formatDate, formatDateTime } from "@/lib/utils";
import { BookingStatusBadge, PaymentStatusBadge, StatusBadge } from "./status-badge";

export function BookingSummary({ booking, showCustomer, showManager }: {
  booking: Booking; showCustomer?: boolean; showManager?: boolean;
}) {
  const menu = bookingMenu(booking);
  const rows: [string, React.ReactNode][] = [
    ["Booking ID", `#${bookingId(booking).slice(-8).toUpperCase()}`],
    ...(showCustomer ? [["Customer", bookingCustomerName(booking)] as [string, React.ReactNode]] : []),
    ...(showManager ? [["Catering partner", bookingManagerName(booking)] as [string, React.ReactNode]] : []),
    ["Event type", booking.eventType || "—"],
    ["Event date", formatDate(booking.eventDate)],
    ["Location", booking.location || "—"],
    ["Guests", bookingGuests(booking)],
    ["Price per person", formatBDT(bookingPricePerPerson(booking))],
    ["Total", <strong key="t" className="text-forest">{formatBDT(bookingTotal(booking))}</strong>],
    ["Status", <BookingStatusBadge key="s" booking={booking} />],
    ["Payment", <PaymentStatusBadge key="p" booking={booking} />],
  ];
  return (
    <div>
      <div className="relative h-48 overflow-hidden rounded-2xl">
        <Image src={bookingImage(booking)} alt={bookingTitle(booking)} fill sizes="640px" className="object-cover" />
      </div>
      <h3 className="mt-4 font-display text-2xl text-forest">{bookingTitle(booking)}</h3>
      <dl className="mt-3 grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 border-b border-forest/8 pb-2">
            <dt className="text-ink/55">{k}</dt><dd className="text-right font-medium text-ink/85">{v}</dd>
          </div>
        ))}
      </dl>
      {booking.specialInstructions && (
        <p className="mt-4 rounded-xl bg-ivory p-3.5 text-sm text-ink/75">
          <span className="font-semibold text-forest">Special instructions: </span>{booking.specialInstructions}
        </p>
      )}
      {(booking.reportedIssue || booking.report?.issue) && (
        <p className="mt-3 rounded-xl bg-red-50 p-3.5 text-sm text-red-800">
          <span className="font-semibold">Reported issue: </span>{booking.reportedIssue || booking.report?.issue}
        </p>
      )}
      {menu.length > 0 && (
        <div className="mt-5">
          <h4 className="font-display text-xl text-forest">Menu snapshot</h4>
          {MENU_CATEGORIES.map((cat) => {
            const items = menu.filter((m) => m.category === cat);
            if (!items.length) return null;
            return (
              <div key={cat} className="mt-3">
                <p className="text-xs font-bold tracking-widest text-brass-dark uppercase">{cat}</p>
                <ul className="mt-1.5 space-y-1 text-sm text-ink/80">
                  {items.map((m, i) => <li key={i}>• {m.name}{m.description ? <span className="text-ink/55"> — {m.description}</span> : null}</li>)}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function BookingMeta({ booking }: { booking: Booking }) {
  return (
    <span className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/60">
      <span className="flex items-center gap-1.5"><CalendarDays className="h-4 w-4 text-brass" />{formatDate(booking.eventDate)}</span>
      <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-brass" />{bookingGuests(booking)} guests</span>
      {booking.location && <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-brass" />{booking.location}</span>}
    </span>
  );
}

const TRACKER = ["Pending", "Confirmed", "Preparation", "In Progress", "Completed"];
export function StatusTracker({ booking }: { booking: Booking }) {
  const status = String(booking.status ?? booking.bookingStatus ?? "Pending");
  if (status === "Cancelled" || status === "Rejected") {
    return (
      <div className="rounded-2xl bg-red-50 px-5 py-4 text-center text-sm font-medium text-red-800">
        This booking was {status.toLowerCase()}.
      </div>
    );
  }
  const current = Math.max(0, TRACKER.indexOf(status));
  return (
    <ol className="flex items-start" aria-label={`Booking progress: ${status}`}>
      {TRACKER.map((step, i) => (
        <li key={step} className="relative flex flex-1 flex-col items-center text-center">
          {i > 0 && <span className={`absolute top-4 right-1/2 left-[-50%] h-0.5 ${i <= current ? "bg-brass" : "bg-forest/15"}`} />}
          <span className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
            i < current ? "bg-brass text-white" : i === current ? "bg-forest text-ivory ring-4 ring-brass/30" : "bg-forest/10 text-ink/50"}`}>
            {i + 1}
          </span>
          <span className={`mt-2 px-1 text-[11px] leading-tight font-medium sm:text-xs ${i <= current ? "text-forest" : "text-ink/45"}`}>
            {step === "Completed" && booking.paymentStatus !== "Paid" && status === "Completed" ? "Awaiting Payment" : step}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function TransactionSummary({ tx }: { tx: Transaction }) {
  const booking = typeof tx.bookingId === "object" ? tx.bookingId : tx.booking;
  const rows: [string, React.ReactNode][] = [
    ["Transaction ID", tx.transactionId || tx.tranId || `#${idOf(tx).slice(-8).toUpperCase()}`],
    ["Customer", tx.customerName || personName(tx.customer ?? tx.customerId, "Customer")],
    ["Catering partner", tx.managerName || personName(tx.manager ?? tx.managerId, "—")],
    ...(booking ? [["Booking", bookingTitle(booking)] as [string, React.ReactNode]] : []),
    ["Amount", <strong key="a" className="text-forest">{formatBDT(txAmount(tx))}</strong>],
    ["Method", txMethod(tx)],
    ["Status", <StatusBadge key="s" status={txStatus(tx)} />],
    ["Date", formatDateTime(tx.paidAt || tx.createdAt)],
  ];
  return (
    <dl className="grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center justify-between gap-4 border-b border-forest/8 pb-2">
          <dt className="text-ink/55">{k}</dt><dd className="text-right font-medium break-all text-ink/85">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
