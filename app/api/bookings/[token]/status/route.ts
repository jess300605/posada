import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** GET /api/bookings/[token]/status. El token es el public_token (nunca el id interno). */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!UUID.test(token)) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const { data } = await supabaseAdmin()
    .from("bookings")
    .select("status,check_in,check_out,guests,total,currency,pending_until,rooms(name)")
    .eq("public_token", token)
    .maybeSingle();
  if (!data) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const room = Array.isArray(data.rooms) ? data.rooms[0] : data.rooms;
  const expired = data.status === "pending" && data.pending_until && new Date(data.pending_until) < new Date();

  // Solo lo necesario para la página de confirmación; sin correo ni teléfono.
  return NextResponse.json(
    {
      status: expired ? "expired" : data.status,
      roomName: room?.name ?? null,
      checkIn: data.check_in,
      checkOut: data.check_out,
      guests: data.guests,
      total: data.total,
      currency: data.currency,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
