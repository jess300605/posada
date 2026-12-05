import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { GalleryManager } from "@/components/admin/gallery-manager";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { getAdminStatus } from "@/lib/admin";
import { listGalleryPhotos } from "@/lib/gallery";

export default async function AdminGalleryPage() {
  const status = await getAdminStatus();
  if (status === "anonymous") redirect("/admin/login");
  if (status === "forbidden") redirect("/admin");

  const photos = await listGalleryPhotos();

  return (
    <main className="adm-page">
      <header className="adm-header">
        <div>
          <p className="adm-eyebrow">Posada El Hojuiste</p>
          <h1>Galería</h1>
        </div>
        <div className="adm-header-actions">
          <AdminNav />
          <SignOutButton />
        </div>
      </header>
      <p className="adm-section-intro">
        Las fotos que subas aquí aparecen primero en la galería pública. Se muestran en el orden en que las agregas.
      </p>
      <GalleryManager photos={photos} />
    </main>
  );
}
