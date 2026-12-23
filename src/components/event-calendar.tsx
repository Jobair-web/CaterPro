"use client";
import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Booking } from "@/types";
import { bookingStatus, bookingTitle } from "@/lib/normalize";
import { formatDate, cn } from "@/lib/utils";
import { Button, Card } from "./ui";
import { BookingStatusBadge } from "./status-badge";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function EventCalendar({ bookings }: { bookings: Booking[] }) {
  const [cursor, setCursor] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [selected, setSelected] = useState<Date>(new Date());
  const year = cursor.getFullYear(), month = cursor.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
  ];
  const eventsOn = useMemo(() => (day: Date) =>
    bookings.filter((b) => b.eventDate && sameDay(new Date(b.eventDate), day)), [bookings]);
  const selectedEvents = eventsOn(selected);
  const move = (delta: number) => setCursor(new Date(year, month + delta, 1));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-2xl text-forest">
            {cursor.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
          </h3>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" onClick={() => move(-1)} aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></Button>
            <Button variant="outline" size="sm" onClick={() => { const d = new Date(); d.setDate(1); setCursor(d); setSelected(new Date()); }}>Today</Button>
            <Button variant="outline" size="icon" onClick={() => move(1)} aria-label="Next month"><ChevronRight className="h-4 w-4" /></Button>
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold tracking-wide text-ink/50 uppercase">
          {WEEKDAYS.map((d) => <div key={d} className="py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (!day) return <div key={`x-${i}`} />;
            const events = eventsOn(day);
            const isToday = sameDay(day, new Date());
            const isSelected = sameDay(day, selected);
            return (
              <button key={day.toISOString()} onClick={() => setSelected(day)}
                aria-label={`${formatDate(day.toISOString())}, ${events.length} events`}
                className={cn("flex min-h-14 cursor-pointer flex-col items-center rounded-xl border p-1.5 text-sm transition sm:min-h-16",
                  isSelected ? "border-brass bg-brass/15" : "border-transparent hover:border-forest/20 hover:bg-forest/5",
                  isToday && "font-bold text-brass-dark")}>
                <span className={cn("flex h-6 w-6 items-center justify-center rounded-full", isToday && "bg-forest text-ivory")}>
                  {day.getDate()}
                </span>
                {events.length > 0 && (
                  <span className="mt-1 hidden w-full space-y-0.5 sm:block">
                    {events.slice(0, 2).map((e, j) => (
                      <span key={j} className="block truncate rounded bg-forest px-1 py-0.5 text-left text-[10px] text-ivory">
                        {bookingTitle(e)}
                      </span>
                    ))}
                    {events.length > 2 && <span className="block text-[10px] text-ink/55">+{events.length - 2} more</span>}
                  </span>
                )}
                {events.length > 0 && <span className="mt-1 h-1.5 w-1.5 rounded-full bg-brass sm:hidden" />}
              </button>
            );
          })}
        </div>
      </Card>
      <Card className="h-fit p-5">
        <h3 className="font-display text-xl text-forest">{formatDate(selected.toISOString())}</h3>
        {selectedEvents.length === 0 ? (
          <p className="mt-3 text-sm text-ink/60">No events scheduled on this day.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {selectedEvents.map((b, i) => (
              <li key={i} className="rounded-xl bg-ivory p-3">
                <p className="font-medium text-forest">{bookingTitle(b)}</p>
                <p className="mt-0.5 text-xs text-ink/60">{b.eventType || "Event"} · {b.location || "Location TBC"}</p>
                <div className="mt-2"><BookingStatusBadge booking={b} /></div>
                <p className="sr-only">{bookingStatus(b)}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
