import { rooms as roomContent } from "@/lib/data";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type RoomListing = (typeof roomContent)[number] & {
  id: string;
  name: string;
  basePrice: number;
};

export async function getRoomListings(): Promise<RoomListing[]> {
  const { data, error } = await supabaseAdmin()
    .from("rooms")
    .select("id, slug, name, base_rate")
    .eq("active", true)
    .order("name");

  if (error) throw error;

  return (data ?? []).flatMap((row) => {
    const content = roomContent.find((room) => room.slug === row.slug);
    if (!content) return [];
    return [{ ...content, id: row.id, name: row.name, basePrice: Number(row.base_rate) }];
  });
}
