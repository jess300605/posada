import { NextResponse } from "next/server";
import { z } from "zod";
import { env, todayInElSalvador } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { quoteStay, type SeasonRate } from "@/lib/pricing";
import { createPaymentLink, getWompiAccessToken } from "@/lib/wompi/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_NIGHTS = 30;
const MAX_PENDING_PER_EMAIL = 3;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const schema = z.object({
  roomSlug: z.string().min(1).max(80),
  checkIn: z.string().regex(DATE),
  checkOut: z.string().regex(DATE),
  guests: z.number().int().min(1).max(20),
  guestName: z.string().trim().min(2).max(120),
  guestEmail: z.string().trim().toLowerCase().email().max(200),
  guestPhone: z.string().trim().max(40).optional(),
  arrivalTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  notes: z.string().trim().max(1000).optional(),
  acceptTerms: z.literal(true),
});

const DB_ERRORS: Record<string, { status: number; message: string }> = {
  dates_unavailable: { status: 409, message: "Esas fechas ya no están disponibles." },
  room_unavailable: { status: 404, message: "La habitación no está disponible." },
  min_nights: { status: 422, message: "No se cumple la estadía mínima de esta habitación." },
  too_many_guests: { status: 422, message: "Excede la capacidad de la habitación." },
};

export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "invalid_data", fields: parsed.error.issues.map((i) => i.path.join(".")) },
      { status: 400 },
    );
  }
  const input = parsed.data;

  // Fechas: no pasadas (hora de El Salvador), salida posterior a llegada, estadía máxima.
  if (input.checkIn < todayInElSalvador()) {
    return NextResponse.json({ error: "past_date", message: "La fecha de llegada ya pasó." }, { status: 422 });
  }
  const nightsCount = (Date.parse(input.checkOut) - Date.parse(input.checkIn)) / 86_400_000;
  if (!(nightsCount >= 1) || nightsCount > MAX_NIGHTS) {
    return NextResponse.json({ error: "invalid_range", message: "Rango de fechas no válido." }, { status: 422 });
  }

  const db = supabaseAdmin();

  const { data: room } = await db
    .from("rooms")
    .select("id,name,base_rate,cleaning_fee,active")
    .eq("slug", input.roomSlug)
    .maybeSingle();
  if (!room || !room.active) {
    return NextResponse.json({ error: "room_not_found" }, { status: 404 });
  }

  // Límite de reservas pendientes por correo (evita bloquear fechas sin pagar).
  const { count } = await db
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq("guest_email", input.guestEmail)
    .eq("status", "pending")
    .gt("pending_until", new Date().toISOString());
  if ((count ?? 0) >= MAX_PENDING_PER_EMAIL) {
    return NextResponse.json(
      { error: "too_many_pending", message: "Tienes varias reservas en proceso. Intenta de nuevo en unos minutos." },
      { status: 429 },
    );
  }

  // Precio SIEMPRE calculado aquí; se ignora cualquier monto del navegador.
  const { data: rates } = await db
    .from("rates")
    .select("start_date,end_date,nightly_rate")
    .eq("room_id", room.id)
    .lte("start_date", input.checkOut)
    .gte("end_date", input.checkIn);
  const seasons: SeasonRate[] = (rates ?? []).map((r) => ({
    startDate: r.start_date,
    endDate: r.end_date,
    nightlyRate: r.nightly_rate,
  }));

  let quote;
  try {
    quote = quoteStay({
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      baseRate: room.base_rate,
      cleaningFee: room.cleaning_fee,
      seasons,
    });
  } catch {
    return NextResponse.json({ error: "pricing_failed" }, { status: 422 });
  }

  // Crea la reserva pending (bloquea la habitación, revisa solapes y Airbnb).
  const { data: created, error: createError } = await db.rpc("create_pending_booking", {
    p_room_id: room.id,
    p_check_in: input.checkIn,
    p_check_out: input.checkOut,
    p_guests: input.guests,
    p_guest_name: input.guestName,
    p_guest_email: input.guestEmail,
    p_guest_phone: input.guestPhone ?? null,
    p_arrival_time: input.arrivalTime ?? null,
    p_notes: input.notes ?? null,
    p_subtotal: quote.subtotal,
    p_cleaning_fee: quote.cleaningFee,
    p_iva: quote.iva,
    p_tourism_fee: quote.tourismFee,
    p_total: quote.total,
  });
  if (createError || !created) {
    const known = DB_ERRORS[createError?.message ?? ""];
    if (known) return NextResponse.json({ error: createError!.message, message: known.message }, { status: known.status });
    console.error("create_pending_booking", createError?.code);
    return NextResponse.json({ error: "booking_failed" }, { status: 500 });
  }

  const bookingId: string = created.id;
  const publicToken: string = created.public_token;

  // Enlace de pago en Wompi. Si falla, se cancela la reserva para liberar las fechas.
  try {
    const site = env("SITE_URL").replace(/\/$/, "");
    const token = await getWompiAccessToken({
      clientId: env("WOMPI_CLIENT_ID"),
      clientSecret: env("WOMPI_CLIENT_SECRET"),
    });
    const link = await createPaymentLink(token, {
      identificadorEnlaceComercio: bookingId,
      monto: Number(quote.total),
      nombreProducto: `Estadía en ${room.name} (${input.checkIn} a ${input.checkOut})`.slice(0, 100),
      configuracion: {
        urlRedirect: `${site}/reserva/confirmacion?token=${publicToken}`,
        urlWebhook: `${site}/api/wompi/webhook`,
        esMontoEditable: false,
        esCantidadEditable: false,
        cantidadPorDefecto: 1,
        notificarTransaccionCliente: true,
      },
      // VERIFICAR el formato de fechaFin en https://docs.wompi.sv/metodos-api/enlace-de-pago
      // El enlace vence 10 min después de la retención, para cubrir pagos justo al límite.
      vigencia: { fechaFin: new Date(Date.parse(created.pending_until) + 10 * 60_000).toISOString() },
      limitesDeUso: { cantidadMaximaPagosExitosos: 1 },
    });

    await db.from("bookings").update({ wompi_link_id: String(link.idEnlace) }).eq("id", bookingId);
    return NextResponse.json({ paymentUrl: link.urlEnlace, publicToken });
  } catch (error) {
    console.error("wompi_link_failed", error instanceof Error ? error.message : "unknown");
    await db.from("bookings").update({ status: "cancelled" }).eq("id", bookingId).eq("status", "pending");
    return NextResponse.json(
      { error: "payment_unavailable", message: "No pudimos iniciar el pago. Intenta de nuevo en unos minutos." },
      { status: 502 },
    );
  }
}
