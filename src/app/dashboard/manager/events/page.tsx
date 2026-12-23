"use client";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { useApi } from "@/hooks/use-api";
import { apiPatch, friendlyError } from "@/lib/api";
import {
  asArray, bookingCustomerName, bookingId, bookingStatus, bookingTitle, bookingTotal,
} from "@/lib/normalize";
import { cn, formatBDT, formatDate } from "@/lib/utils";
import type { Booking } from "@/types";
import { BookingMeta } from "@/components/booking-views";
import { EventCalendar } from "@/components/event-calendar";
import { PageHeader } from "@/components/stat-card";
import { BookingStatusBadge } from "@/components/status-badge";
import { Button, Card, EmptyState, ErrorState, TableSkeleton } from "@/components/ui";

const NEXT: Record<string, string> = {
  Confirmed: "Preparation", Preparation: "In Progress", "In Progress": "Completed",
};
type Tab = "upcoming" | "ongoing" | "completed" | "calendar";
const TABS: { value: Tab; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "calendar", label: "Calendar" },
];

export default function ManagerEvents() {
  const query = useApi<Booking[]>("/api/manager/events");
  const fallback = useApi<Booking[]>(query.error ? "/api/manager/bookings" : null);
  const events = asArray<Booking>(query.data ?? fallback.data);
  const loading = query.loading || (!!query.error && fallback.loading);
  const error = query.error && fallback.error ? query.error : null;
  const [tab, setTab] = useState<Tab>("upcoming");
  const [advancingId, setAdvancingId] = useState<string | null>(null);

  const groups = useMemo(() => ({
    upcoming: events.filter((b) => ["Pending", "Confirmed"].includes(bookingStatus(b))),
    ongoing: events.filter((b) => ["Preparation", "In Progress"].includes(bookingStatus(b))),
    completed: events.filter((b) => bookingStatus(b) === "Completed"),
  }), [events]);

  const advance = async (booking: Booking) => {
    const next = NEXT[bookingStatus(booking)];
    if (!next) return;
    setAdvancingId(bookingId(booking));
    try {
      await apiPatch(`/api/bookings/${bookingId(booking)}/status`, { status: next });
      toast.success(next === "Completed"
        ? "Event completed — the booking is now Awaiting Payment from the customer."
        : `Event moved to ${next}.`);
      await query.refetch();
      if (query.error) await fallback.refetch();
    } catch (err) { toast.error(friendlyError(err, "Could not advance the event status.")); }
    finally { setAdvancingId(null); }
  };

  const list = tab === "calendar" ? [] : groups[tab];
  return (
    <div>
      <PageHeader title="Events" description="Move each event through Confirmed → Preparation → In Progress → Completed, in order." />
      <div className="mb-6 flex flex-wrap gap-1 rounded-full border border-forest/15 bg-white p-1 sm:inline-flex" role="tablist" aria-label="Event groups">
        {TABS.map((t) => (
          <button key={t.value} role="tab" aria-selected={tab === t.value} onClick={() => setTab(t.value)}
            className={cn("flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition",
              tab === t.value ? "bg-forest text-ivory" : "text-forest hover:bg-forest/5")}>
            {t.value === "calendar" && <CalendarDays className="h-4 w-4" />}
            {t.label}
            {t.value !== "calendar" && <span className="text-xs opacity-70">({groups[t.value].length})</span>}
          </button>
        ))}
      </div>

      {loading ? <TableSkeleton /> :
        error ? <ErrorState message={error} onRetry={() => { void query.refetch(); void fallback.refetch(); }} /> :
        tab === "calendar" ? (
          events.length === 0
            ? <EmptyState title="No events to show" description="Confirmed bookings will appear on the calendar." />
            : <EventCalendar bookings={events} />
        ) : list.length === 0 ? (
          <EmptyState title={`No ${tab} events`}
            description={tab === "upcoming" ? "Accepted bookings will appear here as upcoming events."
              : tab === "ongoing" ? "Events in preparation or in progress will appear here."
              : "Completed events (including those Awaiting Payment) will appear here."} />
        ) : (
          <div className="space-y-4">
            {list.map((b) => {
              const next = NEXT[bookingStatus(b)];
              return (
                <Card key={bookingId(b)} className="flex flex-col gap-4 p-5 transition-shadow hover:shadow-lift sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-[22px] text-forest">{bookingTitle(b)}</h2>
                      <BookingStatusBadge booking={b} />
                    </div>
                    <div className="mt-1.5"><BookingMeta booking={b} /></div>
                    <p className="mt-1.5 text-sm text-ink/60">
                      {bookingCustomerName(b)} · {b.eventType || "Event"} · {formatDate(b.eventDate)} · {formatBDT(bookingTotal(b))}
                    </p>
                  </div>
                  {next ? (
                    <Button loading={advancingId === bookingId(b)} onClick={() => advance(b)}>
                      Move to {next} <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : bookingStatus(b) === "Pending" ? (
                    <span className="text-sm text-ink/55">Accept from Bookings first</span>
                  ) : (
                    <span className="text-sm font-medium text-emerald-800">Event finished</span>
                  )}
                </Card>
              );
            })}
          </div>
        )}
    </div>
  );
}
