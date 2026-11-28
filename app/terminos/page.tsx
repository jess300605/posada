import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";

export const metadata: Metadata = {
  title: "Términos y condiciones | Posada El Hojuiste",
  description: "Borrador de ejemplo de los términos y condiciones de Posada El Hojuiste, pendiente de revisión legal.",
};

export default function TermsPage() {
  return <LegalDocument title="Términos y condiciones" eyebrow="Información legal">
    <p className="legal-updated">Borrador de ejemplo · fecha de vigencia por definir</p>
    <section><h2>1. Identificación del alojamiento</h2><p>Posada El Hojuiste («la Posada») presta servicios de hospedaje en El Salvador. La entidad operadora, domicilio legal, número de registro y datos de contacto deben completarse y validarse antes de publicar este documento.</p></section>
    <section><h2>2. Solicitudes y confirmación de reservas</h2><p>Una solicitud de reserva no garantiza disponibilidad ni constituye una reserva confirmada hasta que la Posada lo comunique por un canal autorizado. Los datos, tarifas, impuestos y condiciones finales deben presentarse al huésped antes de cualquier pago.</p></section>
    <section><h2>3. Tarifas, pagos y comprobantes</h2><p>La moneda, métodos de pago, cargos, impuestos, comprobantes y tratamiento de pagos fallidos deben ser definidos por la Posada y revisados conforme a la normativa aplicable antes de habilitar cobros.</p></section>
    <section><h2>4. Cambios, cancelaciones y reembolsos</h2><p>Los plazos de reprogramación, cancelación y reembolso deberán coincidir con la política de estadía vigente comunicada al huésped al reservar. Consulte la <a href="/politicas">página de políticas</a>; sus condiciones actuales siguen pendientes de confirmación.</p></section>
    <section><h2>5. Estadía y reglas de la casa</h2><p>Los horarios de llegada y salida, ocupación máxima, reglas sobre fumar, mascotas, ruido, eventos y daños deben ser confirmados por la Posada. El huésped deberá recibir estas reglas antes de aceptar una reserva.</p></section>
    <section><h2>6. Responsabilidad y fuerza mayor</h2><p>El alcance de las responsabilidades, las excepciones y el tratamiento de circunstancias fuera del control de las partes requieren revisión legal según las leyes aplicables en El Salvador. Este texto no define ni limita derechos legales.</p></section>
    <section><h2>7. Contacto y resolución de consultas</h2><p>Para consultas sobre una solicitud, escribe a <a href="mailto:reservas@posadaelhojuiste.com">reservas@posadaelhojuiste.com</a>. La entidad responsable y los canales formales de reclamación están pendientes de completar.</p></section>
    <section><h2>8. Cambios a estos términos</h2><p>La Posada deberá indicar cómo se comunicarán las actualizaciones, cuándo entrarán en vigor y qué versión aplica a cada reserva.</p></section>
  </LegalDocument>;
}
