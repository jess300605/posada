import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/posada-site";

export const metadata: Metadata = {
  title: "Políticas de estadía | Posada El Hojuiste",
  description: "Horarios, reservaciones, cancelaciones y reglas de convivencia de Posada El Hojuiste en Suchitoto.",
};

const faqs = [
  { question: "¿Cuáles son los horarios de check-in y check-out?", answer: "El check-in es de 3:00 p. m. a 8:00 p. m. y el check-out es hasta las 11:00 a. m. Si necesitas llegar después de las 8:00 p. m., avísanos con al menos 24 horas de anticipación para coordinar el acceso. El early check-in y late check-out dependen de disponibilidad; quienes reservan directamente tienen prioridad para solicitar hasta una hora adicional sin costo, previa confirmación." },
  { question: "¿Cuándo queda confirmada una reserva?", answer: "La reserva queda confirmada cuando la Posada confirma disponibilidad y recibe el pago total o el anticipo acordado. El formulario de este sitio es demostrativo: por ahora no procesa pagos ni verifica transacciones. No ingreses datos de tarjeta aquí; el equipo debe confirmar contigo el método de pago antes de completar la reserva." },
  { question: "¿Se permiten huéspedes adicionales?", answer: "Cada tarifa corresponde a la capacidad máxima indicada en la habitación. No se permiten huéspedes adicionales que no estén registrados, salvo autorización previa de la administración." },
  { question: "¿Cuál es la política de cancelación?", answer: "Puedes cancelar con reembolso del 100% si faltan al menos 14 días para el check-in. Si cancelas entre 7 y 13 días antes, recibes un reembolso del 50%. Para cancelaciones con menos de 7 días de anticipación o por no presentarte, no hay reembolso." },
  { question: "¿Puedo cambiar las fechas de mi estadía?", answer: "Puedes reprogramar sin penalización hasta 7 días antes de la llegada, sujeto a disponibilidad. Si las nuevas fechas corresponden a temporada alta o tienen una tarifa superior, deberás cubrir la diferencia." },
  { question: "¿Cuáles son las reglas de convivencia?", answer: "El horario de silencio es de 10:00 p. m. a 8:00 a. m. No se permiten fiestas, eventos ni visitantes externos sin autorización expresa. No se permite fumar ni vapear en habitaciones, baños o áreas techadas; hay un área designada al aire libre para fumar. El incumplimiento de la regla de no fumar en interiores puede generar un cargo por limpieza profunda y desodorización." },
  { question: "¿Se aceptan mascotas?", answer: "Aceptamos mascotas pequeñas de hasta 10 kg, previa solicitud. Se aplica un cargo único de limpieza por estadía; consúltanos el monto y confirma la autorización antes de viajar." },
  { question: "¿Qué ocurre si hay daños o pierdo una llave?", answer: "Te pedimos cuidar las instalaciones y el mobiliario. Cualquier daño material o pérdida de llaves o controles se evaluará y podrá cargarse al método de pago registrado. La Posada no se hace responsable por objetos de valor olvidados en áreas comunes; te recomendamos mantener tus pertenencias resguardadas en la habitación." },
  { question: "¿Cómo utilizan mis datos personales?", answer: "La información personal se utiliza para gestionar tu solicitud o reservación, la facturación y la asistencia durante tu estadía, y se trata de forma confidencial. Consulta la política de privacidad para más información." },
];

export default function PoliciesPage() {
  return <><SiteHeader /><main className="policies-page">
    <Link className="booking-back-link" href="/"><ArrowLeft size={15} /> Volver a la posada</Link>
    <span className="eyebrow">Antes de reservar</span><h1>Políticas de <em>estadía.</em></h1>
    <p className="policies-intro">Queremos que disfrutes Suchitoto con tranquilidad. Aquí encontrarás los horarios, condiciones de reserva y acuerdos de convivencia de la posada.</p>
    <section className="policy-accordion" aria-labelledby="policy-faq-heading"><div className="policy-section-heading"><span className="eyebrow">Respuestas claras</span><h2 id="policy-faq-heading">Preguntas <em>frecuentes.</em></h2></div>{faqs.map((faq, index) => <details className="policy-faq" key={faq.question} open={index === 0}><summary><span>{faq.question}</span><span className="faq-toggle" aria-hidden="true">+</span></summary><p>{faq.answer}</p></details>)}</section>
    <div className="policy-legal-links"><p>Lee también los <Link href="/terminos">términos y condiciones</Link> y la <Link href="/privacidad">política de privacidad</Link>.</p><Link className="policies-return" href="/reservar">Consultar disponibilidad</Link></div>
  </main><SiteFooter /></>;
}
