import type { Metadata } from "next";
import { z } from "zod";
import { SiteFooter, SiteHeader } from "@/components/posada-site";
import { BookingConfirmation } from "@/components/booking-confirmation";

export const metadata: Metadata = {
  title: "Confirmación de reserva | Posada El Hojuiste",
  description: "Consulta el estado y los detalles de tu solicitud de reserva en Posada El Hojuiste.",
  robots: { index: false, follow: false },
};

export default async function ReservationConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  const { id: requestedId } = await searchParams;
  const id = typeof requestedId === "string" && z.uuid().safeParse(requestedId).success ? requestedId : null;

  return <><SiteHeader /><BookingConfirmation id={id} /><SiteFooter /></>;
}
