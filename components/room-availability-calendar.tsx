"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import type { BookedRange } from "@/lib/availability";
import "./room-availability.css";

type Props = {
  roomName: string;
  today: string;
  bookedRanges: BookedRange[];
};

type DayState = "available" | "booked" | "past";

type CalendarDay = {
  iso: string;
  day: number;
  state: DayState;
  label: string;
};

const MONTHS_AHEAD_LIMIT = 11;
const WEEKDAY_LABELS = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sa"];
const STATE_LABELS: Record<DayState, string> = {
  available: "disponible",
  booked: "ocupada",
  past: "fecha pasada",
};

const monthFormatter = new Intl.DateTimeFormat("es", { month: "long", year: "numeric", timeZone: "UTC" });
const dayFormatter = new Intl.DateTimeFormat("es", { day: "numeric", month: "long", timeZone: "UTC" });

function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function nightsInRange({ checkIn, checkOut }: BookedRange): string[] {
  const nights: string[] = [];
  const cursor = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  for (; cursor < end; cursor.setUTCDate(cursor.getUTCDate() + 1)) {
    nights.push(toIsoDate(cursor));
  }
  return nights;
}

export function RoomAvailabilityCalendar({ roomName, today, bookedRanges }: Props) {
  const [monthOffset, setMonthOffset] = useState(0);
  const bookedNights = useMemo(() => new Set(bookedRanges.flatMap(nightsInRange)), [bookedRanges]);

  const todayDate = parseIsoDate(today);
  const year = todayDate.getUTCFullYear();
  const month = todayDate.getUTCMonth() + monthOffset;
  const firstOfMonth = new Date(Date.UTC(year, month, 1));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const leadingBlanks = firstOfMonth.getUTCDay();
  const monthLabel = monthFormatter.format(firstOfMonth);

  const days: CalendarDay[] = Array.from({ length: daysInMonth }, (_, index) => {
    const date = new Date(Date.UTC(firstOfMonth.getUTCFullYear(), firstOfMonth.getUTCMonth(), index + 1));
    const iso = toIsoDate(date);
    const state: DayState = iso < today ? "past" : bookedNights.has(iso) ? "booked" : "available";
    return {
      iso,
      day: index + 1,
      state,
      label: `${dayFormatter.format(date)}: ${STATE_LABELS[state]}`,
    };
  });

  return (
    <div className="room-calendar">
      <div className="room-calendar-head">
        <button
          type="button"
          onClick={() => setMonthOffset((offset) => offset - 1)}
          disabled={monthOffset === 0}
          aria-label="Mes anterior"
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <h3 aria-live="polite">{monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1)}</h3>
        <button
          type="button"
          onClick={() => setMonthOffset((offset) => offset + 1)}
          disabled={monthOffset >= MONTHS_AHEAD_LIMIT}
          aria-label="Mes siguiente"
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="room-calendar-weekdays" aria-hidden="true">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>

      <ol className="room-calendar-grid" aria-label={`Disponibilidad de ${roomName} en ${monthLabel}`}>
        {Array.from({ length: leadingBlanks }, (_, index) => (
          <li key={`blank-${index}`} className="room-calendar-blank" aria-hidden="true" />
        ))}
        {days.map((calendarDay) => (
          <li key={calendarDay.iso}>
            <time
              dateTime={calendarDay.iso}
              className={`room-day room-day-${calendarDay.state}`}
              aria-label={calendarDay.label}
              title={calendarDay.label}
            >
              {calendarDay.day}
            </time>
          </li>
        ))}
      </ol>

      <ul className="room-calendar-legend">
        <li>
          <span className="room-legend-swatch room-day-available" aria-hidden="true" />
          Disponible
        </li>
        <li>
          <span className="room-legend-swatch room-day-booked" aria-hidden="true" />
          Ocupada
        </li>
        <li>
          <span className="room-legend-swatch room-day-past" aria-hidden="true" />
          Fecha pasada
        </li>
      </ul>
    </div>
  );
}
