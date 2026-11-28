"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const weekDays = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const monthNames = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function monthDays(year: number, month: number) {
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const count = new Date(year, month + 1, 0).getDate();
  return [...Array(firstWeekday).fill(null), ...Array.from({ length: count }, (_, index) => index + 1)];
}

function hasOccupiedNight(start: string, end: string, occupiedDates: Set<string>) {
  const cursor = new Date(`${start}T12:00:00`);
  const finalDate = new Date(`${end}T12:00:00`);
  while (cursor < finalDate) {
    if (occupiedDates.has(toDateKey(cursor))) return true;
    cursor.setDate(cursor.getDate() + 1);
  }
  return false;
}

export function BookingCalendar({
  arrival,
  departure,
  occupiedDates,
  minimumNights,
  onSelectDate,
}: {
  arrival: string;
  departure: string;
  occupiedDates: string[];
  minimumNights: number;
  onSelectDate: (date: string) => void;
}) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const occupied = new Set(occupiedDates);
  const todayKey = toDateKey(new Date());
  const pickingDeparture = Boolean(arrival && !departure);

  function shiftMonth(offset: number) {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  }

  function renderMonth(monthOffset: number) {
    const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + monthOffset, 1);
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = monthDays(year, month);
    const label = `${monthNames[month]} ${year}`;

    return (
      <section className="booking-calendar-month" key={label} aria-label={label}>
        <h3>{label}</h3>
        <div className="booking-calendar-grid" aria-label={`Fechas para ${label}`}>
          {weekDays.map((day) => <span key={day} className="booking-calendar-weekday" aria-hidden="true">{day}</span>)}
          {days.map((day, index) => {
            if (day === null) return <span key={`blank-${index}`} aria-hidden="true" />;
            const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isOccupied = occupied.has(key);
            const isArrival = key === arrival;
            const isDeparture = key === departure;
            const isBetween = Boolean(arrival && departure && key > arrival && key < departure);
            const tooSoon = pickingDeparture && key > arrival && Math.round((new Date(`${key}T12:00:00`).getTime() - new Date(`${arrival}T12:00:00`).getTime()) / 86400000) < minimumNights;
            const blockedByAvailability = pickingDeparture && key > arrival && hasOccupiedNight(arrival, key, occupied);
            const isDisabled = key < todayKey || (isOccupied && (!pickingDeparture || key <= arrival)) || tooSoon || blockedByAvailability;
            const className = [
              "booking-calendar-day",
              isArrival ? "is-arrival" : "",
              isDeparture ? "is-departure" : "",
              isBetween ? "is-between" : "",
              isOccupied ? "is-occupied" : "",
              key === todayKey ? "is-today" : "",
            ].filter(Boolean).join(" ");
            const dateLabel = `${day} de ${monthNames[month]} de ${year}`;
            const status = isOccupied ? "ocupado" : "disponible";

            return (
              <button
                type="button"
                key={key}
                className={className}
                disabled={isDisabled}
                aria-label={`${dateLabel}, ${status}${isArrival ? ", llegada" : ""}${isDeparture ? ", salida" : ""}`}
                aria-pressed={isArrival || isDeparture}
                onClick={() => onSelectDate(key)}
              >
                {day}
              </button>
            );
          })}
        </div>
      </section>
    );
  }

  return (
    <section className="booking-calendar" aria-label="Selecciona las fechas de tu estadía">
      <div className="booking-calendar-heading">
        <div>
          <span className="eyebrow">Fechas de tu estadía</span>
          <p>{arrival ? "Ahora elige tu fecha de salida" : "Selecciona primero tu llegada"} · mínimo {minimumNights} noches</p>
        </div>
        <div className="booking-calendar-controls">
          <button type="button" onClick={() => shiftMonth(-1)} aria-label="Mes anterior" disabled={visibleMonth <= new Date(new Date().getFullYear(), new Date().getMonth(), 1)}><ArrowLeft size={16} /></button>
          <button type="button" onClick={() => shiftMonth(1)} aria-label="Mes siguiente"><ArrowRight size={16} /></button>
        </div>
      </div>
      <div className="booking-calendar-months">{renderMonth(0)}{renderMonth(1)}</div>
      <div className="booking-calendar-legend" aria-label="Leyenda del calendario">
        <span><i className="is-available" /> Disponible</span>
        <span><i className="is-occupied" /> Ocupado</span>
        <span><i className="is-selected" /> Tu estadía</span>
      </div>
    </section>
  );
}
