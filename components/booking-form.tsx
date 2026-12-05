"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import type { RoomListing } from "@/lib/rooms";
import { ARRIVAL_TIME_PATTERN, isValidPhone } from "@/lib/booking-contact";
import "./booking.css";

type Availability = { minNights: number; capacity: number; ranges: { checkIn: string; checkOut: string }[] };
type Quote = { nights: number; subtotal: string; cleaningFee: string; iva: string; tourismFee: string; total: string };

const money = (value: string) => `$${Number(value).toFixed(2)}`;
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/El_Salvador" }).format(new Date());
const nightsBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const bookingDate = (value: string) => new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value}T12:00:00`));

export function BookingForm({ rooms }: { rooms: RoomListing[] }) {
  const params = useSearchParams();
  const firstRoom = rooms[0]?.slug ?? "";
  const initialRoom = rooms.some((r) => r.slug === params.get("room")) ? (params.get("room") as string) : firstRoom;

  const [room, setRoom] = useState(initialRoom);
  const [checkIn, setCheckIn] = useState(params.get("llegada") ?? "");
  const [checkOut, setCheckOut] = useState(params.get("salida") ?? "");
  const [guests, setGuests] = useState(params.get("huespedes") ?? "2");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [arrival, setArrival] = useState("");
  const [notes, setNotes] = useState("");
  const [accepted, setAccepted] = useState(false);

  const [avail, setAvail] = useState<Availability | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<1 | 2>(1);

  // Disponibilidad de la habitación elegida
  useEffect(() => {
    const controller = new AbortController();
    setAvail(null);
    fetch(`/api/availability?room=${encodeURIComponent(room)}`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setAvail(d))
      .catch(() => {});
    return () => controller.abort();
  }, [room]);

  const capacity = avail?.capacity ?? rooms.find((r) => r.slug === room)?.guests ?? 4;
  const datesFilled = Boolean(checkIn && checkOut);
  const nights = datesFilled ? nightsBetween(checkIn, checkOut) : 0;

  const dateProblem = useMemo(() => {
    if (!datesFilled) return null;
    if (checkIn < today()) return "La fecha de llegada ya pasó.";
    if (nights < 1) return "La salida debe ser después de la llegada.";
    if (nights > 30) return "La estadía máxima es de 30 noches. Escríbenos para estadías largas.";
    if (avail && nights < avail.minNights) return `Esta habitación requiere mínimo ${avail.minNights} noche(s).`;
    if (avail?.ranges.some((r) => checkIn < r.checkOut && checkOut > r.checkIn)) {
      return "Esas fechas no están disponibles. Prueba con otras.";
    }
    return null;
  }, [datesFilled, checkIn, checkOut, nights, avail]);

  // Cotización calculada por el servidor
  useEffect(() => {
    setQuote(null);
    setQuoteError(null);
    if (!datesFilled || dateProblem) return;
    const controller = new AbortController();
    fetch(`/api/quote?room=${encodeURIComponent(room)}&checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`, { signal: controller.signal })
      .then(async (r) => {
        const d = await r.json();
        if (r.ok) setQuote(d.quote);
        else setQuoteError(d.message ?? "No pudimos calcular el precio.");
      })
      .catch(() => {});
    return () => controller.abort();
  }, [room, checkIn, checkOut, guests, datesFilled, dateProblem]);

  const canContinue = datesFilled && Boolean(quote) && !dateProblem && !busy;
  const canSubmit = step === 2 && Boolean(quote) && !dateProblem && !busy;

  function continueToDetails() {
    if (!canContinue) return;
    setError(null);
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function backToStay() {
    setError(null);
    setStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function missingContactFields(): string[] {
    const missing: string[] = [];
    if (name.trim().length < 2) missing.push("nombre completo");
    if (!email.includes("@")) missing.push("correo electrónico");
    if (!isValidPhone(phone)) missing.push("WhatsApp o teléfono");
    if (!ARRIVAL_TIME_PATTERN.test(arrival)) missing.push("hora estimada de llegada");
    if (!accepted) missing.push("aceptar las reglas de la casa");
    return missing;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!canSubmit) return;
    const missing = missingContactFields();
    if (missing.length > 0) {
      setError(`Completa estos datos para continuar: ${missing.join(", ")}.`);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          roomSlug: room,
          checkIn,
          checkOut,
          guests: Number(guests),
          guestName: name,
          guestEmail: email,
          guestPhone: phone.trim(),
          arrivalTime: arrival,
          notes: notes || undefined,
          acceptTerms: true,
        }),
      });
      const data = await response.json();
      if (response.ok && data.paymentUrl) {
        window.location.href = data.paymentUrl; // sigue "ocupado" mientras redirige
        return;
      }
      setError(data.message ?? "No pudimos crear la reserva. Revisa los datos e intenta de nuevo.");
    } catch {
      setError("Sin conexión. Intenta de nuevo.");
    }
    setBusy(false);
  }

  return (
    <>
      <h1>Reserva tu <em>estadía</em></h1>
      <p className="bk-lead">Reserva directa, sin cargos de plataformas. Pagas de forma segura con tarjeta.</p>
      <ol className="bk-progress" aria-label="Pasos de la reserva">
        <li className={step === 1 ? "is-current" : "is-complete"} aria-current={step === 1 ? "step" : undefined}>
          <span className="bk-progress-marker">01</span><span>Tu estadía</span>
        </li>
        <li className={step === 2 ? "is-current" : "is-upcoming"} aria-current={step === 2 ? "step" : undefined}>
          <span className="bk-progress-marker">02</span><span>Tus datos</span>
        </li>
      </ol>
      <form className="bk-grid" onSubmit={onSubmit} noValidate>
        {step === 1 ? (
          <section className="bk-card" aria-labelledby="booking-stay-heading">
            <header className="bk-step-heading">
              <span className="bk-step-heading-number">01</span>
              <div><h2 id="booking-stay-heading">Tu estadía</h2><p>Elige habitación, fechas y huéspedes.</p></div>
            </header>
            <div className="bk-row">
              <label className="bk-field">Habitación
                <select value={room} onChange={(e) => setRoom(e.target.value)}>
                  {rooms.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}
                </select>
              </label>
            </div>
            <div className="bk-row two">
              <label className="bk-field">Llegada
                <input type="date" value={checkIn} min={today()} onChange={(e) => setCheckIn(e.target.value)} required />
              </label>
              <label className="bk-field">Salida
                <input type="date" value={checkOut} min={checkIn || today()} onChange={(e) => setCheckOut(e.target.value)} required />
              </label>
            </div>
            <div className="bk-row">
              <label className="bk-field">Huéspedes
                <select value={guests} onChange={(e) => setGuests(e.target.value)}>
                  {Array.from({ length: capacity }, (_, i) => i + 1).map((n) => (
                    <option key={n} value={n}>{n} {n === 1 ? "huésped" : "huéspedes"}</option>
                  ))}
                </select>
              </label>
            </div>
            {dateProblem && <p className="bk-msg err" role="alert">{dateProblem}</p>}
            <button className="bk-btn bk-continue-btn" type="button" onClick={continueToDetails} disabled={!canContinue}>
              {quote ? "Continuar con mis datos" : "Elige tus fechas para continuar"}
            </button>
            {!canContinue && <p className="bk-note bk-step-note" aria-live="polite">{dateProblem ?? quoteError ?? (datesFilled ? "Calculando el precio de tu estadía…" : "Selecciona llegada y salida para continuar.")}</p>}
          </section>
        ) : (
          <section className="bk-card" aria-labelledby="booking-contact-heading">
            <header className="bk-step-heading">
              <span className="bk-step-heading-number">02</span>
              <div><h2 id="booking-contact-heading">Tus datos</h2><p>Solo lo necesario para coordinar tu llegada.</p></div>
            </header>
            <button className="bk-step-back" type="button" onClick={backToStay}>← Modificar habitación o fechas</button>
            <div className="bk-row two">
              <label className="bk-field">Nombre completo
                <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
              </label>
              <label className="bk-field">Correo electrónico
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
              </label>
            </div>
            <div className="bk-row two">
              <label className="bk-field">WhatsApp o teléfono
                <input type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" placeholder="+503 7000 0000" required />
              </label>
              <label className="bk-field">Hora estimada de llegada
                <input type="time" value={arrival} onChange={(e) => setArrival(e.target.value)} required />
              </label>
            </div>
            <div className="bk-row">
              <label className="bk-field"><span>Solicitudes especiales <span className="bk-optional">(opcional)</span></span>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} />
              </label>
            </div>
            <label className="bk-check">
              <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
              <span>Acepto las reglas de la casa y la <Link href="/#politicas">política de cancelación</Link>.</span>
            </label>
            {error && <p className="bk-msg err" role="alert">{error}</p>}
            <div className="bk-form-actions">
              <button className="bk-btn" type="submit" disabled={!canSubmit}>
                {busy ? "Preparando tu pago…" : "Continuar al pago"}
              </button>
            </div>
            <p className="bk-note">Tus fechas se retienen 15 minutos mientras completas el pago.</p>
          </section>
        )}

        <aside className="bk-card bk-summary" aria-label="Resumen de la reserva">
          <h2>Resumen</h2>
          <div className="bk-summary-stay">
            <strong>{rooms.find((r) => r.slug === room)?.name}</strong>
            <span>{datesFilled ? `${bookingDate(checkIn)} — ${bookingDate(checkOut)}` : "Selecciona tus fechas"}</span>
            <span>{guests} {Number(guests) === 1 ? "huésped" : "huéspedes"}</span>
          </div>
          {quote ? (
            <dl>
              <dt>{quote.nights} {quote.nights === 1 ? "noche" : "noches"}</dt><dd>{money(quote.subtotal)}</dd>
              <dt>Limpieza</dt><dd>{money(quote.cleaningFee)}</dd>
              <dt>Contribución de turismo</dt><dd>{money(quote.tourismFee)}</dd>
              <dt>IVA</dt><dd>{money(quote.iva)}</dd>
              <dt className="total">Total (USD)</dt><dd className="total">{money(quote.total)}</dd>
            </dl>
          ) : (
            <p className="bk-msg info">{quoteError ?? "Elige tus fechas para ver el precio."}</p>
          )}
          <p className="bk-note">El pago se procesa de forma segura al finalizar.</p>
        </aside>
      </form>
    </>
  );
}
