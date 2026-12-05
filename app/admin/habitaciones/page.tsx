import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { RoomsManager } from "@/components/admin/rooms-manager";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { getAdminStatus } from "@/lib/admin";
import { getRoomRecords } from "@/lib/rooms";

export default async function AdminRoomsPage() {
  const status = await getAdminStatus();
  if (status === "anonymous") redirect("/admin/login");
  if (status === "forbidden") redirect("/admin");

  const rooms = await getRoomRecords();

  return (
    <main className="adm-page">
      <header className="adm-header">
        <div>
          <p className="adm-eyebrow">Posada El Hojuiste</p>
          <h1>Habitaciones</h1>
        </div>
        <div className="adm-header-actions">
          <AdminNav />
          <SignOutButton />
        </div>
      </header>
      <p className="adm-section-intro">
        Los precios, la capacidad y las camas se actualizan en el sitio y en las cotizaciones al guardar.
      </p>
      <RoomsManager rooms={rooms} />
    </main>
  );
}
