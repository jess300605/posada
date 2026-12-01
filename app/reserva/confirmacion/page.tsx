import { Suspense } from "react";
import { SiteHeader, SiteFooter } from "@/components/posada-site";
import { ConfirmationStatus } from "@/components/confirmation-status";

export const metadata = { title: "Confirmación de reserva | Posada El Hojuiste", robots: { index: false } };

export default function ConfirmacionPage() {
  return (
    <>
      <SiteHeader />
      <main className="bk-page" style={{ maxWidth: 640 }}>
        <Suspense fallback={null}>
          <ConfirmationStatus />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}
