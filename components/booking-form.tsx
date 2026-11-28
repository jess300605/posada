"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { BookingCalendar } from "@/components/booking-calendar";
import { rooms } from "@/lib/data";
import { createBooking } from "@/lib/create-booking";
import { bookingSchema, type BookingSubmission } from "@/lib/booking-schema";
import { calculateBookingPrice, CLEANING_FEE_USD, MINIMUM_STAY_NIGHTS } from "@/lib/pricing";

type BookingFormValues = BookingSubmission;

function dateLabel(value: string) {
  if (!value) return "Selecciona una fecha";
  return new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value}T12:00:00`));
}

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function BookingForm({ initialRoom }: { initialRoom: string }) {
  const router = useRouter();
  const initialSelection = rooms.find((room) => room.slug === initialRoom) ?? rooms[0];
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    mode: "onBlur",
    defaultValues: {
      room: initialSelection.slug,
      arrival: "",
      departure: "",
      guests: Math.min(2, initialSelection.guests),
      fullName: "",
      email: "",
      phone: "",
      arrivalTime: "",
      specialRequests: "",
      acceptsPolicies: false,
    },
  });
  const selectedRoomSlug = useWatch({ control, name: "room" }) ?? initialSelection.slug;
  const selectedRoom = rooms.find((room) => room.slug === selectedRoomSlug) ?? initialSelection;
  const arrival = useWatch({ control, name: "arrival" }) ?? "";
  const departure = useWatch({ control, name: "departure" }) ?? "";
  const guests = useWatch({ control, name: "guests" }) ?? Math.min(2, initialSelection.guests);
  const arrivalDate = arrival ? new Date(`${arrival}T12:00:00`) : null;
  const departureDate = departure ? new Date(`${departure}T12:00:00`) : null;
  const nights = arrivalDate && departureDate && departureDate > arrivalDate
    ? Math.round((departureDate.getTime() - arrivalDate.getTime()) / 86400000)
    : 0;
  const price = useMemo(() => nights > 0 ? calculateBookingPrice({ nightlyRate: selectedRoom.price, nights }) : null, [nights, selectedRoom.price]);

  function selectCalendarDate(date: string) {
    if (!arrival || departure || date <= arrival) {
      setValue("arrival", date, { shouldValidate: true, shouldDirty: true });
      setValue("departure", "", { shouldValidate: true, shouldDirty: true });
      setSubmitError("");
      return;
    }
    setValue("departure", date, { shouldValidate: true, shouldDirty: true });
    setSubmitError("");
  }

  async function onSubmit(data: BookingFormValues) {
    setSubmitting(true);
    setSubmitError("");
    try {
      const result = await createBooking(data);
      router.push(`/reserva/confirmacion?id=${encodeURIComponent(result.id)}`);
    } catch {
      setSubmitError("No pudimos iniciar la solicitud. Revisa tu conexión e inténtalo de nuevo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="booking-layout">
      <form className="booking-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <section className="booking-section" aria-labelledby="booking-stay-heading">
          <div className="booking-section-heading">
            <span className="booking-section-number">01</span>
            <div><h2 id="booking-stay-heading">Tu estadía</h2><p>Escoge habitación, fechas y huéspedes.</p></div>
          </div>
          <div className="booking-field">
            <label htmlFor="booking-room">Habitación</label>
            <select
              id="booking-room"
              {...register("room", {
                onChange: (event) => {
                  const nextRoom = rooms.find((room) => room.slug === event.target.value);
                  if (!nextRoom) return;
                  if (Number(guests) > nextRoom.guests) setValue("guests", nextRoom.guests, { shouldValidate: true });
                  setValue("arrival", "", { shouldValidate: true });
                  setValue("departure", "", { shouldValidate: true });
                  setSubmitError("");
                },
              })}
              aria-invalid={Boolean(errors.room)}
            >
              {rooms.map((room) => <option key={room.slug} value={room.slug}>{room.name} · hasta {room.guests} huéspedes · {currency.format(room.price)}/noche</option>)}
            </select>
            {errors.room && <span className="booking-error">{errors.room.message}</span>}
          </div>

          <div className="booking-date-values" aria-live="polite">
            <div><span>Llegada</span><strong>{dateLabel(arrival)}</strong></div>
            <div><span>Salida</span><strong>{dateLabel(departure)}</strong></div>
          </div>
          <input type="hidden" {...register("arrival")} />
          <input type="hidden" {...register("departure")} />
          <BookingCalendar
            arrival={arrival}
            departure={departure}
            occupiedDates={selectedRoom.occupiedDates}
            minimumNights={MINIMUM_STAY_NIGHTS}
            onSelectDate={selectCalendarDate}
          />
          {(errors.arrival || errors.departure) && <p className="booking-error booking-date-error" role="alert">{errors.arrival?.message ?? errors.departure?.message}</p>}
          <div className="booking-field booking-guests-field">
            <label htmlFor="booking-guests">Número de huéspedes</label>
            <select id="booking-guests" {...register("guests", { valueAsNumber: true })} aria-invalid={Boolean(errors.guests)}>
              {Array.from({ length: selectedRoom.guests }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} {count === 1 ? "huésped" : "huéspedes"}</option>)}
            </select>
            <span className="booking-field-hint">Capacidad máxima: {selectedRoom.guests} {selectedRoom.guests === 1 ? "persona" : "personas"}.</span>
            {errors.guests && <span className="booking-error">{errors.guests.message}</span>}
          </div>
        </section>

        <section className="booking-section" aria-labelledby="booking-contact-heading">
          <div className="booking-section-heading">
            <span className="booking-section-number">02</span>
            <div><h2 id="booking-contact-heading">Tus datos</h2><p>Para coordinar cada detalle de tu llegada.</p></div>
          </div>
          <div className="booking-contact-grid">
            <div className="booking-field booking-field-wide">
              <label htmlFor="booking-name">Nombre completo</label>
              <input id="booking-name" autoComplete="name" placeholder="Tu nombre y apellido" {...register("fullName")} aria-invalid={Boolean(errors.fullName)} />
              {errors.fullName && <span className="booking-error">{errors.fullName.message}</span>}
            </div>
            <div className="booking-field">
              <label htmlFor="booking-email">Correo electrónico</label>
              <input id="booking-email" type="email" autoComplete="email" placeholder="nombre@correo.com" {...register("email")} aria-invalid={Boolean(errors.email)} />
              {errors.email && <span className="booking-error">{errors.email.message}</span>}
            </div>
            <div className="booking-field">
              <label htmlFor="booking-phone">WhatsApp o teléfono</label>
              <input id="booking-phone" type="tel" autoComplete="tel" placeholder="+503 7000 0000" {...register("phone")} aria-invalid={Boolean(errors.phone)} />
              {errors.phone && <span className="booking-error">{errors.phone.message}</span>}
            </div>
            <div className="booking-field">
              <label htmlFor="booking-arrival-time">Hora estimada de llegada</label>
              <input id="booking-arrival-time" type="time" {...register("arrivalTime")} aria-invalid={Boolean(errors.arrivalTime)} />
              {errors.arrivalTime && <span className="booking-error">{errors.arrivalTime.message}</span>}
            </div>
            <div className="booking-field booking-field-wide">
              <label htmlFor="booking-requests">Solicitudes especiales <span>(opcional)</span></label>
              <textarea id="booking-requests" rows={3} maxLength={500} placeholder="¿Hay algo que debamos saber para hacer especial tu estadía?" {...register("specialRequests")} aria-invalid={Boolean(errors.specialRequests)} />
              {errors.specialRequests && <span className="booking-error">{errors.specialRequests.message}</span>}
            </div>
          </div>
          <div className="booking-policy-check">
            <input id="booking-policies" type="checkbox" {...register("acceptsPolicies")} aria-invalid={Boolean(errors.acceptsPolicies)} />
            <div>
              <label htmlFor="booking-policies">Acepto las reglas de la casa y la política de cancelación</label>
              <Link href="/politicas">Leer políticas de estadía</Link>
              {errors.acceptsPolicies && <span className="booking-error">{errors.acceptsPolicies.message}</span>}
            </div>
          </div>
        </section>

        <button className="booking-submit-button" type="submit" disabled={submitting}>
          {submitting ? "Preparando solicitud…" : "Enviar solicitud de reserva"}
          {submitting ? <span className="booking-spinner" aria-hidden="true" /> : <ArrowRight size={17} />}
        </button>
        <p className="booking-secure-note"><ShieldCheck size={15} /> No se realizará ningún cobro en esta etapa de demostración.</p>
        {submitError && <p className="booking-error booking-submit-error" role="alert">{submitError}</p>}
      </form>

      <aside className="booking-summary" aria-label="Resumen de tu reserva">
        <div className="booking-summary-heading"><span className="eyebrow">Tu selección</span><h2>Resumen</h2></div>
        <div className="booking-summary-room">
          <div className="booking-summary-image"><Image src={selectedRoom.image} alt={`Interior de ${selectedRoom.name}`} fill sizes="(max-width: 900px) 100vw, 34vw" /></div>
          <div><h3>{selectedRoom.name}</h3><p>Hasta {selectedRoom.guests} huéspedes</p></div>
        </div>
        <div className="booking-summary-stay">
          <div><span>Fechas</span><strong>{arrival && departure ? `${dateLabel(arrival)} — ${dateLabel(departure)}` : "Selecciona tus fechas"}</strong></div>
          <div><span>Huéspedes</span><strong>{guests} {Number(guests) === 1 ? "huésped" : "huéspedes"}</strong></div>
        </div>
        <div className="booking-price-lines">
          <div><span>{currency.format(selectedRoom.price)} × {nights || "—"} {nights === 1 ? "noche" : "noches"}</span><strong>{price ? currency.format(price.nightsSubtotal) : "—"}</strong></div>
          <div><span>Cargo de limpieza</span><strong>{currency.format(CLEANING_FEE_USD)}</strong></div>
          <div><span>IVA (13%)</span><strong>{price ? currency.format(price.iva) : "—"}</strong></div>
          <div><span>Contribución especial de turismo (5%)</span><strong>{price ? currency.format(price.tourismContribution) : "—"}</strong></div>
        </div>
        <div className="booking-price-total"><span>Total estimado</span><strong>{price ? currency.format(price.total) : "—"}</strong></div>
        <p className="booking-tax-note">La contribución especial de turismo del 5% debe confirmarse con contabilidad antes de publicar.</p>
        <p className="booking-minimum-note">Estadía mínima: {MINIMUM_STAY_NIGHTS} noches.</p>
      </aside>
    </div>
  );
}
