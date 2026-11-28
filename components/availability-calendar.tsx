"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const weekDays = ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"];
const monthNames = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

export function AvailabilityCalendar({ occupiedDates }: { occupiedDates: string[] }) {
  const [month, setMonth] = useState({ year: 2026, month: 11 });
  const occupied = useMemo(() => new Set(occupiedDates), [occupiedDates]);
  const days = useMemo(() => {
    const firstDay = new Date(Date.UTC(month.year, month.month, 1)).getUTCDay();
    const offset = (firstDay + 6) % 7;
    const total = new Date(Date.UTC(month.year, month.month + 1, 0)).getUTCDate();
    return [...Array(offset).fill(null), ...Array.from({ length: total }, (_, index) => index + 1)];
  }, [month]);

  function shiftMonth(offset: number) {
    const next = new Date(Date.UTC(month.year, month.month + offset, 1));
    setMonth({ year: next.getUTCFullYear(), month: next.getUTCMonth() });
  }

  return <section className="availability" aria-labelledby="availability-title"><div className="availability-heading"><div><span className="eyebrow">Planea tu estadía</span><h2 id="availability-title">Disponibilidad</h2></div><div className="calendar-controls"><button type="button" onClick={() => shiftMonth(-1)} aria-label="Mes anterior"><ArrowLeft size={16}/></button><strong>{monthNames[month.month]} {month.year}</strong><button type="button" onClick={() => shiftMonth(1)} aria-label="Mes siguiente"><ArrowRight size={16}/></button></div></div><div className="calendar-grid" role="grid" aria-label={`Disponibilidad para ${monthNames[month.month]} de ${month.year}`}>{weekDays.map((day) => <span key={day} className="calendar-weekday" role="columnheader">{day}</span>)}{days.map((day, index) => {
    if (day === null) return <span key={`empty-${index}`} aria-hidden="true"/>;
    const key = `${month.year}-${String(month.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const isOccupied = occupied.has(key);
    return <span key={key} role="gridcell" aria-label={`${day} de ${monthNames[month.month]}: ${isOccupied ? "ocupado" : "disponible"}`} className={`calendar-day ${isOccupied ? "is-occupied" : "is-available"}`}>{day}</span>;
  })}</div><div className="calendar-legend"><span><i className="legend-available"/> Disponible</span><span><i className="legend-occupied"/> Ocupado</span></div><p className="calendar-note">Calendario de referencia. Confirma tus fechas al reservar.</p></section>;
}
