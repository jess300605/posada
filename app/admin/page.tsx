import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/admin-nav";
import { BookingsTable } from "@/components/admin/bookings-table";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { getAdminStatus, listBookings } from "@/lib/admin";

export default async function AdminPage() {
  const status = await getAdminStatus();
  if (status === "anonymous") redirect("/admin/login");

  if (status === "forbidden") {
    return (
      <main className="adm-page adm-auth">
        <section className="adm-card" aria-labelledby="adm-denied-heading">
          <h1 id="adm-denied-heading">Sin acceso</h1>
          <p className="adm-lead">Tu cuenta no tiene permisos para ver el panel. Pide acceso al administrador de la posada.</p>
          <SignOutButton />
        </section>
      </main>
    );
  }

  const bookings = await listBookings();

  return (
    <main className="adm-page">
      <header className="adm-header">
        <div>
          <p className="adm-eyebrow">Posada El Hojuiste</p>
          <h1>Panel de reservas</h1>
        </div>
        <div className="adm-header-actions">
          <AdminNav />
          <SignOutButton />
        </div>
      </header>
      <BookingsTable bookings={bookings} />
    </main>
  );
}
