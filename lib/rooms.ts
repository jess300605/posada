import { rooms as roomContent } from "@/lib/data";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type RoomListing = (typeof roomContent)[number] & {
  id: string;
  name: string;
  basePrice: number;
  singleGuestPrice: number;
  capacity: number;
  beds: string;
};

export type RoomRecord = {
  id: string;
  slug: string;
  name: string;
  capacity: number;
  beds: string;
  baseRate: number;
  singleGuestRate: number;
  cleaningFee: number;
  minNights: number;
  active: boolean;
};

export async function getRoomListings(): Promise<RoomListing[]> {
  const { data, error } = await supabaseAdmin()
    .from("rooms")
    .select("id, slug, name, capacity, beds, base_rate, single_guest_rate")
    .eq("active", true)
    .order("name");

  if (error) throw error;

  return (data ?? []).flatMap((row) => {
    const content = roomContent.find((room) => room.slug === row.slug);
    if (!content) return [];
    return [
      {
        ...content,
        id: row.id,
        name: row.name,
        capacity: row.capacity,
        beds: row.beds,
        basePrice: Number(row.base_rate),
        singleGuestPrice: Number(row.single_guest_rate),
      },
    ];
  });
}

/** Todas las habitaciones, incluidas las inactivas, para el panel admin. */
export async function getRoomRecords(): Promise<RoomRecord[]> {
  const { data, error } = await supabaseAdmin()
    .from("rooms")
    .select("id, slug, name, capacity, beds, base_rate, single_guest_rate, cleaning_fee, min_nights, active")
    .order("name");

  if (error) throw new Error(`rooms_list_failed:${error.code}`);

  return (data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    capacity: row.capacity,
    beds: row.beds,
    baseRate: Number(row.base_rate),
    singleGuestRate: Number(row.single_guest_rate),
    cleaningFee: Number(row.cleaning_fee),
    minNights: row.min_nights,
    active: row.active,
  }));
}
