"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminStatus, type AdminActionResult } from "@/lib/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";

const MAX_RATE_USD = 10_000;

const roomSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().trim().min(2, "El nombre necesita al menos 2 caracteres.").max(80),
    capacity: z.coerce.number().int("La capacidad debe ser un número entero.").min(1).max(10),
    beds: z.string().trim().max(200),
    baseRate: z.coerce.number().positive("La tarifa de dos personas debe ser mayor a 0.").max(MAX_RATE_USD),
    singleGuestRate: z.coerce.number().positive("La tarifa de una persona debe ser mayor a 0.").max(MAX_RATE_USD),
    cleaningFee: z.coerce.number().min(0).max(MAX_RATE_USD),
    minNights: z.coerce.number().int().min(1).max(30),
    active: z.boolean(),
  })
  .refine((room) => room.singleGuestRate <= room.baseRate, {
    message: "La tarifa de una persona no puede ser mayor que la de dos personas.",
    path: ["singleGuestRate"],
  });

export async function updateRoom(_previous: AdminActionResult | null, formData: FormData): Promise<AdminActionResult> {
  if ((await getAdminStatus()) !== "admin") return { ok: false, message: "Tu sesión ya no es válida." };

  const parsed = roomSchema.safeParse({
    id: formData.get("id"),
    name: formData.get("name"),
    capacity: formData.get("capacity"),
    beds: formData.get("beds") ?? "",
    baseRate: formData.get("baseRate"),
    singleGuestRate: formData.get("singleGuestRate"),
    cleaningFee: formData.get("cleaningFee"),
    minNights: formData.get("minNights"),
    active: formData.get("active") === "on",
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Revisa los datos de la habitación." };
  }

  const room = parsed.data;
  const { error } = await supabaseAdmin()
    .from("rooms")
    .update({
      name: room.name,
      capacity: room.capacity,
      beds: room.beds,
      base_rate: room.baseRate,
      single_guest_rate: room.singleGuestRate,
      cleaning_fee: room.cleaningFee,
      min_nights: room.minNights,
      active: room.active,
    })
    .eq("id", room.id);

  if (error) {
    console.error("room_update_failed", error.code);
    return { ok: false, message: "No pudimos guardar los cambios. Intenta de nuevo." };
  }

  revalidatePath("/admin/habitaciones");
  revalidatePath("/");
  revalidatePath("/galeria");
  return { ok: true, message: `${room.name} se guardó correctamente.` };
}
