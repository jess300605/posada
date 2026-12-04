import { ArrowUpRight } from "lucide-react";
import { WHATSAPP_URL } from "@/lib/contact";
import "@/components/inner-pages.css";

const contactOptions = [
  { label: "WhatsApp", value: "Escríbenos al chat", detail: "La forma más rápida de resolver tus dudas.", href: WHATSAPP_URL, external: true },
  { label: "Teléfono", value: "+503 6674 7785", detail: "Llámanos en horario de atención.", href: "tel:+50366747785", external: false },
  { label: "Correo", value: "posadahojuiste@gmail.com", detail: "Para consultas y solicitudes detalladas.", href: "mailto:posadahojuiste@gmail.com", external: false },
];

export function ContactCards() {
  return (
    <section className="inner-section" aria-label="Medios de contacto">
      <ul className="contact-grid">
        {contactOptions.map(option => (
          <li key={option.label}>
            <a
              className="contact-card"
              href={option.href}
              {...(option.external ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              <span>{option.label}</span>
              <strong>{option.value}</strong>
              <p>{option.detail}</p>
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
