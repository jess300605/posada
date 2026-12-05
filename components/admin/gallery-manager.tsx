"use client";

import { useActionState, useEffect, useRef } from "react";
import Image from "next/image";
import { deleteGalleryPhoto, uploadGalleryPhoto } from "@/app/admin/galeria/actions";
import type { GalleryRecord } from "@/lib/gallery";
import type { AdminActionResult } from "@/lib/admin";

export function GalleryManager({ photos }: { photos: GalleryRecord[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [result, formAction, pending] = useActionState<AdminActionResult | null, FormData>(uploadGalleryPhoto, null);

  useEffect(() => {
    if (result?.ok) formRef.current?.reset();
  }, [result]);

  return (
    <>
      <form ref={formRef} action={formAction} className="adm-upload" aria-labelledby="gallery-upload-heading">
        <h2 id="gallery-upload-heading" className="sr-only">Subir una foto</h2>
        <label className="adm-field">
          Foto (JPG, PNG o WebP, hasta 5 MB)
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required />
        </label>
        <label className="adm-field">
          Descripción para lectores de pantalla
          <input name="alt" maxLength={200} required placeholder="Ej. Jardín con palmeras al atardecer" />
        </label>
        <label className="adm-field">
          Pie de foto (opcional)
          <input name="caption" maxLength={120} placeholder="Ej. Jardines" />
        </label>
        <button className="adm-submit" type="submit" disabled={pending}>
          {pending ? "Subiendo…" : "Subir foto"}
        </button>
        {result && (
          <p className={`adm-msg ${result.ok ? "info" : "err"}`} role="status">
            {result.message}
          </p>
        )}
      </form>

      {photos.length === 0 ? (
        <p className="adm-empty">Aún no hay fotos subidas. Las fotos de la galería pública aparecerán aquí al agregarlas.</p>
      ) : (
        <ul className="adm-photo-grid">
          {photos.map((photo) => (
            <li key={photo.id} className="adm-photo">
              <Image src={photo.url} alt={photo.alt} width={400} height={300} unoptimized />
              <div className="adm-photo-body">
                <p>{photo.caption ?? photo.alt}</p>
                <form action={deleteGalleryPhoto}>
                  <input type="hidden" name="id" value={photo.id} />
                  <button className="adm-remove" type="submit" aria-label={`Eliminar foto: ${photo.alt}`}>
                    Eliminar
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
