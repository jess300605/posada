import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { quoteStay, type PriceQuote, type SeasonRate } from "./pricing";

export type RoomForQuote = {
  id: string;
  name: string;
  capacity: number;
  base_rate: number | string;
  single_guest_rate: number | string;
  cleaning_fee: number | string;
  active: boolean;
};

export async function loadRoom(db: SupabaseClient, slug: string): Promise<RoomForQuote | null> {
  const { data } = await db
    .from("rooms")
    .select("id,name,capacity,base_rate,single_guest_rate,cleaning_fee,active")
    .eq("slug", slug)
    .maybeSingle();
  return data && data.active ? (data as RoomForQuote) : null;
}

/** ÚNICO lugar donde se calcula el precio: lo usan /api/quote y /api/bookings. */
export async function loadQuote(
  db: SupabaseClient,
  room: RoomForQuote,
  checkIn: string,
  checkOut: string,
  guests: number,
): Promise<PriceQuote> {
  const { data: rates } = await db
    .from("rates")
    .select("start_date,end_date,nightly_rate")
    .eq("room_id", room.id)
    .lte("start_date", checkOut)
    .gte("end_date", checkIn);
  const seasons: SeasonRate[] = (rates ?? []).map((r) => ({
    startDate: r.start_date,
    endDate: r.end_date,
    nightlyRate: r.nightly_rate,
  }));
  return quoteStay({
    checkIn,
    checkOut,
    guests,
    baseRate: room.base_rate,
    singleGuestRate: room.single_guest_rate,
    cleaningFee: room.cleaning_fee,
    seasons,
  });
}
