import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal-document";

export const metadata: Metadata = {
  title: "Privacidad | Posada El Hojuiste",
  description: "Cómo Posada El Hojuiste utiliza y protege la información relacionada con tu estadía.",
};

export default function PrivacyPage() {
  return <LegalDocument title="Privacidad y datos personales" eyebrow="Cuidamos tu información">
    <p className="legal-updated">Uso de la información de huéspedes</p>
    <section><h2>1. Información que compartes</h2><p>Al solicitar una estadía puedes proporcionar tu nombre, correo electrónico, teléfono, fechas, número de huéspedes, hora estimada de llegada y solicitudes especiales. También se genera una referencia y un resumen de la reservación.</p></section>
    <section><h2>2. Para qué utilizamos tus datos</h2><p>Tu información se utiliza exclusivamente para gestionar tu solicitud o reservación, coordinar la facturación y brindarte asistencia antes y durante tu estadía en Posada El Hojuiste.</p></section>
    <section><h2>3. Confidencialidad y pagos</h2><p>Tratamos tu información personal de forma confidencial y limitamos su uso a los fines descritos. El formulario de reservación disponible actualmente es demostrativo y no procesa pagos ni solicita datos de tarjeta. No compartas información financiera por este medio.</p></section>
    <section><h2>4. Conservación y consultas</h2><p>La Posada conservará la información solo durante el tiempo necesario para atender la solicitud y cumplir las obligaciones aplicables. Para consultar, corregir o solicitar información sobre tus datos, escribe a <a href="mailto:reservas@posadaelhojuiste.com">reservas@posadaelhojuiste.com</a>.</p></section>
    <section><h2>5. Cambios a esta política</h2><p>Si se actualizan las finalidades o la forma de tratar la información, esta página se actualizará. Para consultas sobre privacidad, contacta a la Posada antes de enviar una solicitud.</p></section>
  </LegalDocument>;
}
