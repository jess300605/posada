import "server-only";
import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const GALLERY_BUCKET = "gallery";

export type GalleryRecord = {
  id: string;
  storagePath: string;
  alt: string;
  caption: string | null;
  sortOrder: number;
  url: string;
};

export function galleryPublicUrl(storagePath: string): string {
  const base = env("NEXT_PUBLIC_SUPABASE_URL").replace(/\/$/, "");
  return `${base}/storage/v1/object/public/${GALLERY_BUCKET}/${storagePath}`;
}

export async function listGalleryPhotos(): Promise<GalleryRecord[]> {
  const { data, error } = await supabaseAdmin()
    .from("gallery_photos")
    .select("id, storage_path, alt, caption, sort_order")
    .order("sort_order")
    .order("created_at");

  if (error) throw new Error(`gallery_list_failed:${error.code}`);

  return (data ?? []).map((row) => ({
    id: row.id,
    storagePath: row.storage_path,
    alt: row.alt,
    caption: row.caption,
    sortOrder: row.sort_order,
    url: galleryPublicUrl(row.storage_path),
  }));
}
