import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/posada-site";
import { ContactCards } from "@/components/contact-cards";
import { SitePageHero } from "@/components/site-page-hero";

export const metadata: Metadata = {
  title: "Contacto | Posada El Hojuiste",
  description: "Escríbenos o llámanos para resolver tus dudas antes de reservar en Posada El Hojuiste.",
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <SitePageHero
          eyebrow="Contacto"
          title="Hablemos de"
          emphasis="tu visita."
          description="Resuelve tus dudas antes de reservar. Elige el canal que prefieras."
        />
        <ContactCards />
      </main>
      <SiteFooter />
    </>
  );
}
