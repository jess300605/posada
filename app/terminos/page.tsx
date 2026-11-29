import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";

export const metadata: Metadata = {
  title: "Términos y condiciones | Posada El Hojuiste",
  description: "Condiciones de reservación y estadía en Posada El Hojuiste, Suchitoto.",
};

export default function TermsPage() {
  return <LegalDocument title="Términos y condiciones" eyebrow="Información de tu estadía">
    <p className="legal-updated">Condiciones de reservación y convivencia</p>
    <section><h2>1. Solicitudes y confirmación</h2><p>El envío del formulario del sitio constituye una solicitud y no garantiza disponibilidad ni confirma por sí mismo una estadía. La reserva queda confirmada cuando la Posada confirma disponibilidad y recibe el pago total o el anticipo acordado. El formulario actual es demostrativo y no procesa ni verifica pagos; no ingreses datos de tarjeta en el sitio. El equipo debe confirmar el método de pago antes de completar la reserva.</p></section>
    <section><h2>2. Tarifas y ocupación</h2><p>Las tarifas corresponden a la capacidad máxima publicada para cada habitación. No se permiten huéspedes adicionales que no estén registrados sin autorización previa de la administración. Cualquier cargo aplicable se comunicará al huésped antes de confirmar la reserva.</p></section>
    <section><h2>3. Llegada y salida</h2><p>El check-in es de 3:00 p. m. a 8:00 p. m. y el check-out es hasta las 11:00 a. m. Para llegadas después de las 8:00 p. m., se debe avisar con al menos 24 horas de anticipación. Early check-in y late check-out están sujetos a disponibilidad; las reservas directas tienen prioridad para solicitar hasta una hora adicional sin costo, previa confirmación.</p></section>
    <section><h2>4. Cancelaciones y cambios</h2><p>Se reembolsa el 100% al cancelar con al menos 14 días de anticipación; el reembolso es del 50% al cancelar entre 7 y 13 días antes. No hay reembolsos para cancelaciones con menos de 7 días de anticipación ni por no presentarse. Se permiten cambios de fechas sin penalización hasta 7 días antes de la llegada, sujetos a disponibilidad y al pago de cualquier diferencia de tarifa. Consulta la <a href="/politicas">política de estadía</a>.</p></section>
    <section><h2>5. Convivencia y cuidado de la propiedad</h2><p>El horario de silencio es de 10:00 p. m. a 8:00 a. m. No se permiten fiestas, eventos ni visitantes externos sin autorización expresa. Está prohibido fumar o vapear dentro de las habitaciones, baños y áreas techadas; hay un área designada al aire libre. El incumplimiento puede generar un cargo por limpieza profunda y desodorización. Los daños materiales y la pérdida de llaves o controles se evaluarán y podrán cargarse al método de pago registrado. Las mascotas pequeñas de hasta 10 kg se aceptan previa solicitud y con un cargo único de limpieza por estadía.</p></section>
    <section><h2>6. Objetos personales y privacidad</h2><p>La Posada no se hace responsable por objetos de valor olvidados en áreas comunes. Recomendamos mantener tus pertenencias resguardadas en la habitación. La información personal se usa para gestionar la reservación, facturación y asistencia durante la estadía; consulta la <a href="/privacidad">política de privacidad</a>.</p></section>
    <section><h2>7. Consultas</h2><p>Para consultas sobre una solicitud o estas condiciones, escribe a <a href="mailto:reservas@posadaelhojuiste.com">reservas@posadaelhojuiste.com</a> o contáctanos antes de reservar.</p></section>
  </LegalDocument>;
}
