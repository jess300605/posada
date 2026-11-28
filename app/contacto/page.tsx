import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { SiteFooter, SiteHeader } from "@/components/posada-site";

export const metadata: Metadata = {
  title: "Contacto | Posada El Hojuiste",
  description: "Comunícate con el equipo de Posada El Hojuiste para consultas sobre tu estadía.",
};

const whatsappUrl = `https://wa.me/50370000000?text=${encodeURIComponent("Hola, quisiera consultar sobre una estadía en Posada El Hojuiste.")}`;

export default function ContactPage() {
  return <><SiteHeader /><main className="contact-page">
    <Link className="booking-back-link" href="/"><ArrowLeft size={15} /> Volver a la posada</Link>
    <header className="contact-intro"><span className="eyebrow">Estamos para ayudarte</span><h1>Una conversación<br /><em>lo cambia todo.</em></h1><p>Cuéntanos qué tienes en mente. El equipo de reservas te ayudará a preparar tu visita.</p></header>
    <div className="contact-layout">
      <ContactForm />
      <aside className="contact-sidebar" aria-label="Otras formas de contacto">
        <span className="eyebrow">También puedes</span><h2>Hablar con <em>nosotros.</em></h2>
        <a className="contact-method" href="mailto:reservas@posadaelhojuiste.com"><span><Mail size={17} /></span><div><small>Correo de reservas</small><strong>reservas@posadaelhojuiste.com</strong></div><ArrowUpRight size={15} /></a>
        <a className="contact-method" href="tel:+50370000000"><span><Phone size={17} /></span><div><small>Teléfono / WhatsApp</small><strong>+503 7000 0000</strong></div><ArrowUpRight size={15} /></a>
        <a className="contact-whatsapp" href={whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Abrir WhatsApp <ArrowUpRight size={15} /></a>
        <p className="contact-response-note">Al usar WhatsApp, el mensaje se abrirá en la aplicación para que puedas revisarlo antes de enviarlo.</p>
      </aside>
    </div>
  </main><SiteFooter /></>;
}
