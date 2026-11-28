import { randomBytes, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { bookingSchema } from "@/lib/booking-schema";
import { addMockReservation } from "@/lib/mock-reservations";
import { calculateBookingPrice } from "@/lib/pricing";
import { rooms } from "@/lib/data";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Revisa los datos de la reserva." }, { status: 400 });
  }

  const submission = parsed.data;
  const room = rooms.find((item) => item.slug === submission.room);
  if (!room) return NextResponse.json({ error: "La habitación no está disponible." }, { status: 400 });

  const arrival = new Date(`${submission.arrival}T12:00:00`);
  const departure = new Date(`${submission.departure}T12:00:00`);
  const nights = Math.round((departure.getTime() - arrival.getTime()) / 86400000);
  // Recalculate the payable amount on the server; never accept a browser-supplied total.
  const price = calculateBookingPrice({ nightlyRate: room.price, nights });
  const id = randomUUID();
  const reference = `PH-${randomBytes(3).toString("hex").toUpperCase()}`;

  addMockReservation({
    id,
    reference,
    status: "processing",
    readyAt: Date.now() + 3500,
    arrival: submission.arrival,
    departure: submission.departure,
    roomName: room.name,
    guests: submission.guests,
    price,
  });

  return NextResponse.json({ id }, { status: 201, headers: { "Cache-Control": "no-store" } });
}
