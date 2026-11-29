"use client";

import Link from "next/link";
import useSWR from "swr";
import { useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Check, CircleCheck, CircleX, Clock3, Download, MapPin, Users, LoaderCircle } from "lucide-react";
import type { ReservationStatus } from "@/lib/reservation-types";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const fetcher = async (url: string): Promise<ReservationStatus> => {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error("No pudimos confirmar la reserva.");
  return response.json() as Promise<ReservationStatus>;
};

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`));
}

function calendarDate(value: string) {
  return value.replaceAll("-", "");
}

function escapeIcs(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll(";", "\\;").replaceAll(",", "\\,").replaceAll("\n", "\\n");
}

function downloadAppleCalendar(reservation: ReservationStatus) {
  const start = calendarDate(reservation.arrival);
  const end = calendarDate(reservation.departure);
  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Posada El Hojuiste//Reserva//ES",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${reservation.id}@posadaelhojuiste.com`,
    `DTSTAMP:${new Date().toISOString().replaceAll("-", "").replaceAll(":", "").replace(/\.\d{3}/, "")}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${escapeIcs(`Estadía en Posada El Hojuiste · ${reservation.roomName}`)}`,
    `DESCRIPTION:${escapeIcs(`Reserva ${reservation.reference} · ${reservation.guests} huéspedes`)}`,
    "LOCATION:Posada El Hojuiste, El Salvador",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `posada-el-hojuiste-${reservation.reference.toLowerCase()}.ics`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function googleCalendarUrl(reservation: ReservationStatus) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Estadía en Posada El Hojuiste · ${reservation.roomName}`,
    dates: `${calendarDate(reservation.arrival)}/${calendarDate(reservation.departure)}`,
    details: `Reserva ${reservation.reference} · ${reservation.guests} huéspedes`,
    location: "Posada El Hojuiste, El Salvador",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function BookingConfirmation({ id }: { id: string | null }) {
  const [calendarNotice, setCalendarNotice] = useState("");
  const { data, error, isLoading } = useSWR<ReservationStatus>(id ? `/api/reservas/${encodeURIComponent(id)}` : null, fetcher, {
    refreshInterval: (latest) => latest?.status === "confirmed" || latest?.status === "failed" ? 0 : 3000,
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  });
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const failed = !id || Boolean(error) || data?.status === "failed";
  const confirmed = data?.status === "confirmed";
  const processing = !failed && !confirmed;

  const arrival = data ? new Date(`${data.arrival}T12:00:00`) : null;
  const departure = data ? new Date(`${data.departure}T12:00:00`) : null;
  const googleUrl = data ? googleCalendarUrl(data) : "#";

  return (
    <main className="confirmation-page">
      <div className="confirmation-inner">
        <Link className="booking-back-link" href="/"><ArrowLeft size={15} /> Volver a la posada</Link>
        <section className={`confirmation-status ${confirmed ? "is-confirmed" : failed ? "is-failed" : "is-processing"}`} aria-live="polite" aria-atomic="true">
          {processing ? <span className="confirmation-status-icon"><LoaderCircle className="confirmation-spinner" size={27} /></span> : confirmed ? <span className="confirmation-status-icon"><CircleCheck size={29} /></span> : <span className="confirmation-status-icon"><CircleX size={29} /></span>}
          <span className="eyebrow">Reserva directa</span>
          <h1>{processing ? "Registrando tu solicitud…" : confirmed ? "Solicitud recibida" : "No pudimos registrar tu solicitud"}</h1>
          <p>{processing ? "Estamos guardando los datos de tu solicitud. La disponibilidad y la confirmación final deben coordinarse con el equipo de la posada." : confirmed ? "Recibimos los detalles de tu solicitud. Contacta a la posada para confirmar disponibilidad y coordinar el pago acordado." : "No encontramos la solicitud. Contáctanos para revisar el estado antes de volver a enviarla."}</p>
        </section>

        <div className="confirmation-demo-note" role="note">Demostración: todavía no se procesa ni verifica ningún pago real.</div>

        {confirmed && data && arrival && departure && (
          <>
            <section className="confirmation-card" aria-labelledby="reservation-details-title">
              <div className="confirmation-card-heading"><div><span className="eyebrow">Tu estadía</span><h2 id="reservation-details-title">Detalles de la reserva</h2></div><div className="confirmation-reference"><span>Referencia</span><strong>{data.reference}</strong></div></div>
              <div className="confirmation-facts">
                <div><CalendarDays size={17} /><span>Fechas</span><strong>{dateLabel(data.arrival)} – {dateLabel(data.departure)}</strong></div>
                <div><MapPin size={17} /><span>Habitación</span><strong>{data.roomName}</strong></div>
                <div><Users size={17} /><span>Huéspedes</span><strong>{data.guests} {data.guests === 1 ? "huésped" : "huéspedes"}</strong></div>
              </div>
              <div className="confirmation-price-lines">
                <div><span>{currency.format(data.price.nightlyRate)} × {data.price.nights} {data.price.nights === 1 ? "noche" : "noches"}</span><strong>{currency.format(data.price.nightsSubtotal)}</strong></div>
                <div><span>Limpieza</span><strong>{currency.format(data.price.cleaningFee)}</strong></div>
                <div><span>IVA (13%)</span><strong>{currency.format(data.price.iva)}</strong></div>
                <div><span>Contribución de turismo (5%)</span><strong>{currency.format(data.price.tourismContribution)}</strong></div>
                <div className="confirmation-total"><span>Total estimado</span><strong>{currency.format(data.price.total)}</strong></div>
              </div>
              <div className="confirmation-calendar-actions">
                <a className="confirmation-button confirmation-button-primary" href={googleUrl} target="_blank" rel="noreferrer"><CalendarDays size={16} /> Agregar a Google Calendar</a>
                <button className="confirmation-button confirmation-button-secondary" type="button" onClick={() => { downloadAppleCalendar(data); setCalendarNotice("Se descargó el archivo .ics para agregarlo a Apple Calendar."); }}><Download size={16} /> Agregar a Apple Calendar</button>
              </div>
              {calendarNotice && <p className="confirmation-calendar-notice" role="status">{calendarNotice}</p>}
            </section>

            <section className="arrival-guide" aria-labelledby="arrival-guide-title">
              <span className="arrival-guide-icon"><MapPin size={18} /></span>
              <div><span className="eyebrow">Antes de llegar</span><h2 id="arrival-guide-title">Tu guía de llegada</h2><p>El equipo de la posada coordinará contigo la ubicación exacta y los detalles de acceso. Comparte tu hora estimada de llegada y avísanos si necesitas indicaciones para el camino.</p><div className="access-code-notice"><Clock3 size={17} /><p>El código de acceso se enviará de forma privada entre 24 y 48 horas antes de tu llegada. Por seguridad, no se muestra ningún código en esta página.</p></div></div>
            </section>
          </>
        )}

        {processing && <div className="confirmation-wait-card"><Clock3 size={19} /><p>{isLoading ? "Conectando con el estado de tu reserva…" : "La consulta se actualiza cada pocos segundos. Puedes dejar esta pestaña abierta."}</p></div>}
        {failed && <div className="confirmation-failed-card"><p>El formulario no procesa pagos. Si necesitas ayuda, escríbenos antes de volver a enviar tu solicitud.</p><a href="mailto:reservas@posadaelhojuiste.com?subject=Ayuda%20con%20mi%20solicitud">Escribir a reservas@posadaelhojuiste.com</a></div>}
        <div className="confirmation-footer-links"><Link href="/ubicacion"><MapPin size={14} /> Cómo llegar</Link><Link href="/contacto">Contactar a la posada</Link><span>{data?.status === "confirmed" ? <><Check size={14} /> Detalles listos para guardar</> : null}</span></div>
      </div>
    </main>
  );
}
