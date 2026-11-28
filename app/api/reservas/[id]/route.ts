import { NextResponse } from "next/server";
import { z } from "zod";
import { mockReservations } from "@/lib/mock-reservations";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Identificador inválido." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  const reservation = mockReservations.get(id);
  if (!reservation) {
    return NextResponse.json({ error: "No encontramos esta reserva." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  if (reservation.status === "processing" && Date.now() >= reservation.readyAt) {
    reservation.status = "confirmed";
  }

  const { readyAt: _readyAt, ...publicReservation } = reservation;
  return NextResponse.json(publicReservation, { headers: { "Cache-Control": "no-store" } });
}
