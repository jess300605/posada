import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/posada-site";
import { LocationMap } from "@/components/location-map";
import { SitePageHero } from "@/components/site-page-hero";

export const metadata: Metadata = {
  title: "Ubicación | Posada El Hojuiste",
  description: "Cómo llegar a Posada El Hojuiste en Suchitoto, El Salvador.",
};

export default function LocationPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <SitePageHero
          eyebrow="Ubicación"
          title="Llega sin"
          emphasis="perderte."
          description="Ubicada en Suchitoto, con la ruta marcada para que llegues directo a la posada."
        />
        <LocationMap />
      </main>
      <SiteFooter />
    </>
  );
}
