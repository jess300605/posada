import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";

export const metadata: Metadata = {
  title: "Privacidad | Posada El Hojuiste",
  description: "Borrador de ejemplo de privacidad y tratamiento de datos personales, pendiente de revisión legal.",
};

export default function PrivacyPage() {
  return <LegalDocument title="Privacidad y datos personales" eyebrow="Cuidamos tu información">
    <p className="legal-updated">Borrador de ejemplo · fecha de vigencia por definir</p>
    <section><h2>1. Responsable del tratamiento</h2><p>La entidad operadora de Posada El Hojuiste sería responsable del tratamiento. Su nombre legal, domicilio, identificación y canal formal de privacidad deben completarse antes de publicar esta política.</p></section>
    <section><h2>2. Información que podría recopilarse</h2><p>Al solicitar una estadía, podrían solicitarse nombre, correo electrónico, teléfono, fechas, número de huéspedes y preferencias necesarias para coordinar la visita. No se deben recopilar datos que no sean necesarios para esos fines.</p></section>
    <section><h2>3. Finalidades y base legal</h2><p>La información podría utilizarse para responder consultas, gestionar disponibilidad y reservas, coordinar la llegada, atender solicitudes y cumplir obligaciones legales. La Posada debe identificar y documentar la base legal aplicable a cada finalidad.</p></section>
    <section><h2>4. Pagos y proveedores</h2><p>Si se habilitan pagos, el proveedor de pago, los datos que recibe y sus condiciones de privacidad deben informarse aquí. El sitio no debería almacenar datos completos de tarjetas. Los proveedores de alojamiento web, correo y analítica también deben identificarse tras su revisión.</p></section>
    <section><h2>5. Conservación y seguridad</h2><p>Los plazos de conservación y las medidas de seguridad deben definirse de acuerdo con las obligaciones de la Posada y la legislación aplicable. No conservar los datos más tiempo del necesario para las finalidades informadas.</p></section>
    <section><h2>6. Derechos y solicitudes</h2><p>La Posada debe indicar qué derechos pueden ejercer los titulares, cómo presentar una solicitud, cómo verificar identidad y en qué plazo responderá. El procedimiento y la autoridad competente deben validarse con asesoría legal local.</p></section>
    <section><h2>7. Cookies y tecnologías similares</h2><p>Antes de publicar, se debe inventariar cualquier cookie, herramienta de analítica o tecnología de terceros usada en el sitio, describir su finalidad y habilitar controles o avisos cuando sean necesarios.</p></section>
    <section><h2>8. Contacto y cambios</h2><p>Para iniciar una consulta sobre privacidad, escribe a <a href="mailto:reservas@posadaelhojuiste.com">reservas@posadaelhojuiste.com</a>. La Posada debe confirmar que este buzón es el canal adecuado y explicar cómo se avisarán cambios a esta política.</p></section>
  </LegalDocument>;
}
