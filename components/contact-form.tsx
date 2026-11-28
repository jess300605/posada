"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowUpRight, Send } from "lucide-react";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Escribe tu nombre.").max(100, "El nombre es demasiado largo."),
  email: z.string().trim().pipe(z.email("Escribe un correo electrónico válido.")),
  phone: z.string().trim().refine((value) => /^\+?[0-9][0-9\s().-]{5,22}$/.test(value) && value.replace(/\D/g, "").length >= 7, "Escribe un teléfono válido."),
  message: z.string().trim().min(10, "Cuéntanos un poco más (mínimo 10 caracteres).").max(1200, "El mensaje debe tener 1,200 caracteres o menos."),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [notice, setNotice] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ContactValues>({ resolver: zodResolver(contactSchema), mode: "onBlur" });

  function onSubmit(values: ContactValues) {
    const subject = encodeURIComponent(`Consulta de ${values.name}`);
    const body = encodeURIComponent(`Nombre: ${values.name}\nCorreo: ${values.email}\nTeléfono: ${values.phone}\n\nMensaje:\n${values.message}`);
    setNotice("Se abrirá tu aplicación de correo para que revises y envíes la consulta.");
    window.location.assign(`mailto:reservas@posadaelhojuiste.com?subject=${subject}&body=${body}`);
  }

  return <form className="contact-form" onSubmit={handleSubmit(onSubmit)} noValidate>
    <div className="contact-form-heading"><span className="eyebrow">Cuéntanos</span><h2>¿En qué podemos <em>ayudarte?</em></h2><p>Completa tus datos y se preparará un correo con tu consulta para que puedas revisarlo antes de enviarlo.</p></div>
    <div className="contact-field-grid">
      <div className="contact-field"><label htmlFor="contact-name">Nombre</label><input id="contact-name" autoComplete="name" placeholder="Tu nombre" {...register("name")} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} />{errors.name && <span id="contact-name-error" className="booking-error">{errors.name.message}</span>}</div>
      <div className="contact-field"><label htmlFor="contact-email">Correo electrónico</label><input id="contact-email" type="email" autoComplete="email" placeholder="nombre@correo.com" {...register("email")} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} />{errors.email && <span id="contact-email-error" className="booking-error">{errors.email.message}</span>}</div>
      <div className="contact-field contact-field-wide"><label htmlFor="contact-phone">Teléfono</label><input id="contact-phone" type="tel" autoComplete="tel" placeholder="+503 7000 0000" {...register("phone")} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "contact-phone-error" : undefined} />{errors.phone && <span id="contact-phone-error" className="booking-error">{errors.phone.message}</span>}</div>
      <div className="contact-field contact-field-wide"><label htmlFor="contact-message">Mensaje</label><textarea id="contact-message" rows={5} maxLength={1200} placeholder="Cuéntanos cómo podemos ayudarte" {...register("message")} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-error" : undefined} />{errors.message && <span id="contact-message-error" className="booking-error">{errors.message.message}</span>}</div>
    </div>
    <button className="contact-submit" type="submit" disabled={isSubmitting}>Preparar consulta <Send size={16} /></button>
    {notice && <p className="contact-notice" role="status">{notice}</p>}
    <p className="contact-form-footnote">El formulario no envía ni almacena tus datos en este sitio; abre tu aplicación de correo.</p>
  </form>;
}
