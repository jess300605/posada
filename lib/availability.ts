import { supabaseAdmin } from "@/lib/supabase/admin";

export type BookedRange = { checkIn: string; checkOut: string };
export type RoomAvailability = { today: string; bookedRanges: BookedRange[] };

const localDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/El_Salvador",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export async function getRoomAvailability(roomId: string): Promise<RoomAvailability> {
  const db = supabaseAdmin();
  const today = localDateFormatter.format(new Date());

  const [bookings, blocks] = await Promise.all([
    db
      .from("bookings")
      .select("check_in, check_out, status, pending_until")
      .eq("room_id", roomId)
      .in("status", ["confirmed", "pending"])
      .gte("check_out", today),
    db.from("external_blocks").select("check_in, check_out").eq("room_id", roomId).gte("check_out", today),
  ]);
  if (bookings.error) throw bookings.error;
  if (blocks.error) throw blocks.error;

  const now = Date.now();
  const activeBookings = (bookings.data ?? []).filter(
    (booking) =>
      booking.status === "confirmed" ||
      (booking.pending_until !== null && Date.parse(booking.pending_until) > now),
  );

  const bookedRanges = [...activeBookings, ...(blocks.data ?? [])].map((row) => ({
    checkIn: row.check_in,
    checkOut: row.check_out,
  }));

  return { today, bookedRanges };
}
