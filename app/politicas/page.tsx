import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, TriangleAlert } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/posada-site";

export const metadata: Metadata = {
  title: "Políticas de estadía | Posada El Hojuiste",
  description: "Consulta las políticas de cancelación, horarios y reglas de casa de Posada El Hojuiste.",
};

const faqs = [
  { question: "¿Cuál es la política de cancelación?", answer: "Borrador por confirmar: cancelación con reembolso del 100% hasta 14 días antes de la llegada; reembolso del 50% hasta 7 días antes. Después de ese plazo, la condición aplicable debe confirmarse con la posada antes de activar pagos." },
  { question: "¿Cuáles son los horarios de check-in y check-out?", answer: "Horario propuesto pendiente de confirmación: check-in de 3:00 p. m. a 8:00 p. m. y check-out a las 11:00 a. m. Si necesitas otro horario, consulta disponibilidad con el equipo." },
  { question: "¿Se permite fumar o llevar mascotas?", answer: "Reglas pendientes de confirmación por la posada: consulta antes de reservar si se permite fumar en áreas designadas y si se aceptan mascotas. No asumas que una excepción está aprobada sin confirmación escrita." },
  { question: "¿Cuáles son las horas de silencio?", answer: "Horario propuesto: de 10:00 p. m. a 8:00 a. m. Debe confirmarse con la posada y aplicarse con consideración hacia los demás huéspedes." },
  { question: "¿Se pueden organizar eventos?", answer: "Los eventos requieren autorización previa de la posada. Capacidad, horarios, cargos y restricciones todavía deben confirmarse antes de publicarse." },
  { question: "¿Puedo reprogramar mi estadía?", answer: "Borrador por confirmar: el cambio de fechas podría ser gratuito si se solicita entre 7 y 14 días antes de la llegada, sujeto a disponibilidad. El plazo exacto debe definirse y cualquier diferencia de tarifa aplicable se cobraría al huésped." },
  { question: "¿Cómo se manejan mis datos personales?", answer: "Los datos de contacto y los detalles de la reserva se usarían para gestionar la estadía y comunicarse contigo. Los fines, la base legal, los plazos de conservación, los proveedores y los canales para ejercer tus derechos deben detallarse en la política de privacidad aprobada." },
];

export default function PoliciesPage() {
  return <><SiteHeader /><main className="policies-page">
    <Link className="booking-back-link" href="/"><ArrowLeft size={15} /> Volver a la posada</Link>
    <span className="eyebrow">Antes de reservar</span><h1>Políticas de <em>estadía.</em></h1>
    <p className="policies-intro">Las condiciones con etiqueta «por confirmar» son un borrador de contenido. La posada debe revisarlas y aprobarlas antes de habilitar reservas pagadas.</p>
    <aside className="policy-review-note"><TriangleAlert size={18} /><p><strong>Revisión pendiente.</strong> Los plazos, porcentajes y reglas que siguen no deben tratarse como condiciones definitivas hasta que la posada los confirme.</p></aside>
    <section className="policy-accordion" aria-labelledby="policy-faq-heading"><div className="policy-section-heading"><span className="eyebrow">Respuestas claras</span><h2 id="policy-faq-heading">Preguntas <em>frecuentes.</em></h2></div>{faqs.map((faq, index) => <details className="policy-faq" key={faq.question} open={index === 0}><summary><span>{faq.question}</span><span className="faq-toggle" aria-hidden="true">+</span></summary><p>{faq.answer}</p></details>)}</section>
    <div className="policy-legal-links"><p>Lee también el borrador de <Link href="/terminos">términos y condiciones</Link> y la <Link href="/privacidad">política de privacidad</Link>.</p><Link className="policies-return" href="/reservar">Volver a la reserva</Link></div>
  </main><SiteFooter /></>;
}
