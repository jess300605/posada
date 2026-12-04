import type { Metadata } from "next";
import { RoomsSection, SiteFooter, SiteHeader } from "@/components/posada-site";
import { SitePageHero } from "@/components/site-page-hero";
import { getRoomListings } from "@/lib/rooms";

export const metadata: Metadata = {
  title: "Habitaciones | Posada El Hojuiste",
  description: "Dos apartamentos independientes con cuarto, baño y sala privados en Suchitoto, El Salvador.",
};

export default async function RoomsPage() {
  const rooms = await getRoomListings();
  return (
    <>
      <SiteHeader />
      <main>
        <SitePageHero
          eyebrow="Habitaciones"
          title="Dos apartamentos"
          emphasis="para tu estadía."
          description="Cada uno tiene cuarto, baño y sala privados. Elige el que mejor se adapte a tu visita y revisa su disponibilidad."
        />
        <RoomsSection rooms={rooms} />
      </main>
      <SiteFooter />
    </>
  );
}
