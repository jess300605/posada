import { Suspense } from "react";
import { SiteHeader, SiteFooter } from "@/components/posada-site";
import { BookingForm } from "@/components/booking-form";

export const metadata = { title: "Reservar | Posada El Hojuiste" };

export default function ReservarPage() {
  return (
    <>
      <SiteHeader />
      <main className="bk-page">
        <Suspense fallback={null}>
          <BookingForm />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
