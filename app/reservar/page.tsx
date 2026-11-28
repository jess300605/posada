import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { BookingForm } from "@/components/booking-form";
import { SiteFooter, SiteHeader } from "@/components/posada-site";
import { rooms } from "@/lib/data";

export const metadata: Metadata = {
  title: "Reserva tu estadía | Posada El Hojuiste",
  description: "Elige tu habitación, fechas y huéspedes para solicitar tu reserva en Posada El Hojuiste.",
};

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  const { room: requestedRoom } = await searchParams;
  const initialRoom = rooms.some((room) => room.slug === requestedRoom) ? requestedRoom! : rooms[0].slug;

  return (
    <>
      <SiteHeader />
      <main className="booking-page">
        <div className="booking-page-inner">
          <Link className="booking-back-link" href="/"><ArrowLeft size={15} /> Volver a la posada</Link>
          <header className="booking-page-intro">
            <span className="eyebrow">Reserva directa</span>
            <h1>Tu estadía, <em>a tu ritmo.</em></h1>
            <p>Cuéntanos cómo imaginas tu visita. Revisaremos los detalles y te ayudaremos a preparar una estadía especial.</p>
          </header>
          <BookingForm initialRoom={initialRoom} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
