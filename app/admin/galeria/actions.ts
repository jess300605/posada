"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { GALLERY_BUCKET } from "@/lib/gallery";
import { getAdminStatus, type AdminActionResult } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";

const MAX_BYTES = 5 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const metaSchema = z.object({
  alt: z.string().trim().min(1, "Escribe una descripción breve de la foto.").max(200),
  caption: z.string().trim().max(120).optional(),
});

function revalidateGallery() {
  revalidatePath("/admin/galeria");
  revalidatePath("/galeria");
}

export async function uploadGalleryPhoto(
  _previous: AdminActionResult | null,
  formData: FormData,
): Promise<AdminActionResult> {
  if ((await getAdminStatus()) !== "admin") return { ok: false, message: "Tu sesión ya no es válida." };

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Elige una foto." };
  const extension = EXTENSIONS[file.type];
  if (!extension) return { ok: false, message: "Usa una imagen JPG, PNG o WebP." };
  if (file.size > MAX_BYTES) return { ok: false, message: "La foto supera los 5 MB." };

  const meta = metaSchema.safeParse({ alt: formData.get("alt"), caption: formData.get("caption") || undefined });
  if (!meta.success) return { ok: false, message: meta.error.issues[0]?.message ?? "Revisa la descripción." };

  const db = supabaseAdmin();
  const storagePath = `${randomUUID()}.${extension}`;
  const { error: uploadError } = await db.storage
    .from(GALLERY_BUCKET)
    .upload(storagePath, file, { contentType: file.type, cacheControl: "31536000" });
  if (uploadError) {
    console.error("gallery_upload_failed", uploadError.message);
    return { ok: false, message: "No pudimos subir la foto. Intenta de nuevo." };
  }

  const { count } = await db.from("gallery_photos").select("id", { count: "exact", head: true });
  const { error: insertError } = await db.from("gallery_photos").insert({
    storage_path: storagePath,
    alt: meta.data.alt,
    caption: meta.data.caption || null,
    sort_order: (count ?? 0) + 1,
  });
  if (insertError) {
    await db.storage.from(GALLERY_BUCKET).remove([storagePath]);
    console.error("gallery_insert_failed", insertError.code);
    return { ok: false, message: "No pudimos guardar la foto. Intenta de nuevo." };
  }

  revalidateGallery();
  return { ok: true, message: "Foto agregada a la galería." };
}

export async function deleteGalleryPhoto(formData: FormData): Promise<void> {
  if ((await getAdminStatus()) !== "admin") return;
  const id = z.string().min(1).safeParse(formData.get("id"));
  if (!id.success) return;

  const db = supabaseAdmin();
  const { data, error } = await db
    .from("gallery_photos")
    .delete()
    .eq("id", id.data)
    .select("storage_path")
    .maybeSingle();
  if (error) {
    console.error("gallery_delete_failed", error.code);
    return;
  }
  if (data) await db.storage.from(GALLERY_BUCKET).remove([data.storage_path]);

  revalidateGallery();
}
