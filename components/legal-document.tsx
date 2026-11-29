import Link from "next/link";
import { ArrowLeft, TriangleAlert } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/posada-site";

export function LegalDocument({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return <><SiteHeader /><main className="legal-page">
    <Link className="booking-back-link" href="/"><ArrowLeft size={15} /> Volver a la posada</Link>
    <header className="legal-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>Información para ayudarte a preparar tu estadía con confianza.</p></header>
    <aside className="legal-review-notice"><TriangleAlert size={18} /><p><strong>Información importante.</strong> Estas condiciones resumen las políticas comunicadas por la Posada El Hojuiste. Si tienes una duda o necesitas una excepción, contáctanos y espera confirmación antes de reservar.</p></aside>
    <article className="legal-content">{children}</article>
    <Link className="policies-return" href="/contacto">¿Tienes una consulta? Contáctanos</Link>
  </main><SiteFooter /></>;
}
