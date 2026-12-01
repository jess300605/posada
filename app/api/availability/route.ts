import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { todayInElSalvador } from "@/lib/env";

export const dynamic = "force-dynamic";

/** GET /api/availability?room=suite-jardin  → rangos ocupados (sin datos personales). */
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("room");
  if (!slug) return NextResponse.json({ error: "room_required" }, { status: 400 });

  const db = supabaseAdmin();
  const { data: room } = await db
    .from("rooms")
    .select("id,min_nights,capacity,active")
    .eq("slug", slug)
    .maybeSingle();
  if (!room || !room.active) return NextResponse.json({ error: "room_not_found" }, { status: 404 });

  const { data, error } = await db
    .from("occupied_dates")
    .select("check_in,check_out")
    .eq("room_id", room.id)
    .gt("check_out", todayInElSalvador())
    .order("check_in");
  if (error) return NextResponse.json({ error: "availability_failed" }, { status: 500 });

  return NextResponse.json(
    {
      minNights: room.min_nights,
      capacity: room.capacity,
      ranges: (data ?? []).map((r) => ({ checkIn: r.check_in, checkOut: r.check_out })),
    },
    { headers: { "cache-control": "no-store" } },
  );
}
