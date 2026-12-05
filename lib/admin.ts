import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type AdminStatus = "anonymous" | "forbidden" | "admin";

export type AdminActionResult = { ok: boolean; message: string };

/** Verifica la sesión del visitante y si su cuenta está en la tabla admins. */
export async function getAdminStatus(): Promise<AdminStatus> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "anonymous";

  const { data, error } = await supabaseAdmin()
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error(`admin_lookup_failed:${error.code}`);
  return data ? "admin" : "forbidden";
}

export type AdminBooking = {
  id: string;
  status: "pending" | "confirmed" | "cancelled";
  checkIn: string;
  checkOut: string;
  guests: number;
  guestName: string;
  guestEmail: string;
  guestPhone: string | null;
  arrivalTime: string | null;
  notes: string | null;
  total: string;
  pendingUntil: string | null;
  createdAt: string;
  roomName: string;
};

type BookingRow = {
  id: string;
  status: AdminBooking["status"];
  check_in: string;
  check_out: string;
  guests: number;
  guest_name: string;
  guest_email: string;
  guest_phone: string | null;
  arrival_time: string | null;
  notes: string | null;
  total: string;
  pending_until: string | null;
  created_at: string;
  rooms: { name: string } | { name: string }[] | null;
};

/** Reservas para el panel. Solo se llama después de verificar que el usuario es admin. */
export async function listBookings(): Promise<AdminBooking[]> {
  const { data, error } = await supabaseAdmin()
    .from("bookings")
    .select(
      "id,status,check_in,check_out,guests,guest_name,guest_email,guest_phone,arrival_time,notes,total,pending_until,created_at,rooms(name)",
    )
    .order("check_in", { ascending: true })
    .limit(500);
  if (error) throw new Error(`bookings_list_failed:${error.code}`);

  return ((data ?? []) as BookingRow[]).map((row) => {
    const room = Array.isArray(row.rooms) ? row.rooms[0] : row.rooms;
    return {
      id: row.id,
      status: row.status,
      checkIn: row.check_in,
      checkOut: row.check_out,
      guests: row.guests,
      guestName: row.guest_name,
      guestEmail: row.guest_email,
      guestPhone: row.guest_phone,
      arrivalTime: row.arrival_time,
      notes: row.notes,
      total: row.total,
      pendingUntil: row.pending_until,
      createdAt: row.created_at,
      roomName: room?.name ?? "Habitación",
    };
  });
}
