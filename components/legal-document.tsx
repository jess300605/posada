import Link from "next/link";
import { ArrowLeft, TriangleAlert } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/posada-site";

export function LegalDocument({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return <><SiteHeader /><main className="legal-page">
    <Link className="booking-back-link" href="/"><ArrowLeft size={15} /> Volver a la posada</Link>
    <header className="legal-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>Documento de ejemplo preparado para revisión antes de su publicación.</p></header>
    <aside className="legal-review-notice"><TriangleAlert size={18} /><p><strong>Borrador para revisión legal.</strong> Este texto es una plantilla de referencia, no asesoría legal. La posada debe revisarlo, completar los datos faltantes y aprobarlo antes de aceptar reservas o recopilar información de huéspedes.</p></aside>
    <article className="legal-content">{children}</article>
    <Link className="policies-return" href="/contacto">¿Tienes una consulta? Contáctanos</Link>
  </main><SiteFooter /></>;
}
