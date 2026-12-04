import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/posada-site";
import { PoliciesList } from "@/components/policies-list";
import { SitePageHero } from "@/components/site-page-hero";

export const metadata: Metadata = {
  title: "Políticas de estadía | Posada El Hojuiste",
  description: "Reservas, llegadas, cancelaciones y convivencia en Posada El Hojuiste.",
};

export default function PoliciesPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <SitePageHero
          eyebrow="Políticas"
          title="Reglas claras,"
          emphasis="estadía tranquila."
          description="Lo que necesitas saber antes, durante y después de tu estadía."
        />
        <PoliciesList />
      </main>
      <SiteFooter />
    </>
  );
}
