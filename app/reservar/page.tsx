import { Suspense } from "react";
import { SiteHeader, SiteFooter } from "@/components/posada-site";
import { BookingForm } from "@/components/booking-form";
import { getRoomListings } from "@/lib/rooms";

export const metadata = { title: "Reservar | Posada El Hojuiste" };

export default async function ReservarPage() {
  const rooms = await getRoomListings();
  return (
    <>
      <SiteHeader />
      <main className="bk-page">
        <Suspense fallback={null}>
          <BookingForm rooms={rooms} />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
