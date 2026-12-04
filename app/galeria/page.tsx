import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/posada-site";
import { GalleryGrid, type GalleryPhoto } from "@/components/gallery-grid";
import { SitePageHero } from "@/components/site-page-hero";
import { heroImages } from "@/lib/data";
import { getRoomListings } from "@/lib/rooms";

export const metadata: Metadata = {
  title: "Galería | Posada El Hojuiste",
  description: "Jardines, espacios y apartamentos de Posada El Hojuiste en Suchitoto, El Salvador.",
};

export default async function GalleryPage() {
  const rooms = await getRoomListings();
  const photos: GalleryPhoto[] = [
    ...heroImages.map(src => ({ src, alt: "Jardines tropicales de la posada", caption: "Jardines" })),
    ...rooms.map(room => ({ src: room.image, alt: `Interior de ${room.name}`, caption: room.name })),
  ];
  return (
    <>
      <SiteHeader />
      <main>
        <SitePageHero
          eyebrow="Galería"
          title="Cada rincón,"
          emphasis="en imágenes."
          description="Un recorrido por los jardines y los apartamentos antes de tu llegada."
        />
        <GalleryGrid photos={photos} />
      </main>
      <SiteFooter />
    </>
  );
}
