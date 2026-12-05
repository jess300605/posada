import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { todayInElSalvador } from "@/lib/env";
import { loadQuote, loadRoom } from "@/lib/quote";

export const dynamic = "force-dynamic";

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** GET /api/quote?room=slug&checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const slug = q.get("room") ?? "";
  const checkIn = q.get("checkIn") ?? "";
  const checkOut = q.get("checkOut") ?? "";
  if (!slug || !DATE.test(checkIn) || !DATE.test(checkOut)) {
    return NextResponse.json({ error: "invalid_params" }, { status: 400 });
  }
  const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / 86_400_000;
  if (checkIn < todayInElSalvador() || !(nights >= 1) || nights > 30) {
    return NextResponse.json({ error: "invalid_range", message: "Rango de fechas no válido." }, { status: 422 });
  }

  const db = supabaseAdmin();
  const room = await loadRoom(db, slug);
  if (!room) return NextResponse.json({ error: "room_not_found" }, { status: 404 });

  const guests = Number(q.get("guests") ?? "2");
  if (!Number.isInteger(guests) || guests < 1 || guests > room.capacity) {
    return NextResponse.json(
      { error: "too_many_guests", message: `Esta habitación admite de 1 a ${room.capacity} huéspedes.` },
      { status: 422 },
    );
  }

  try {
    const quote = await loadQuote(db, room, checkIn, checkOut, guests);
    return NextResponse.json({ quote }, { headers: { "cache-control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "pricing_failed" }, { status: 422 });
  }
}
