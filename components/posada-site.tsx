"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Coffee, Heart, Menu, ShieldCheck, Sparkles, Star, X } from "lucide-react";
import { heroImages, recommendations, reviews } from "@/lib/data";
import type { RoomListing } from "@/lib/rooms";
import { SharedArea } from "@/components/shared-area";
import "@/components/room-grid.css";

import { WHATSAPP_URL as wa } from "@/lib/contact";
const navLinks = [["Inicio", "/"], ["Habitaciones", "/habitaciones"], ["Galería", "/galeria"], ["Ubicación", "/ubicacion"], ["Políticas", "/politicas"], ["Contacto", "/contacto"]];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return <header className="site-header"><div className="header-inner">
    <Link href="/" className="brand" aria-label="Posada El Hojuiste, inicio"><span className="brand-mark">h.</span><span>Posada <em>El Hojuiste</em></span></Link>
    <nav className="desktop-nav" aria-label="Navegación principal">{navLinks.map(([label, href]) => <a key={label} href={href}>{label}</a>)}</nav>
    <a className="header-cta" href="/reservar">Reserva tu estadía <ArrowUpRight size={15}/></a>
    <button className="mobile-menu" aria-label={open ? "Cerrar menú" : "Abrir menú"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
  </div>{open && <nav className="mobile-nav" aria-label="Navegación móvil">{navLinks.map(([label, href]) => <a key={label} href={href} onClick={() => setOpen(false)}>{label}</a>)}<a className="mobile-book" href="/reservar" onClick={() => setOpen(false)}>Reserva tu estadía</a></nav>}</header>;
}

function ReservationForm() {
  return <form className="booking-card" id="reservar" action="/reservar">
    <div className="booking-intro"><span className="eyebrow">Tu pausa comienza aquí</span><h2>Haz espacio para<br/><em>lo bonito.</em></h2></div>
    <label>Fecha de llegada<input aria-label="Fecha de llegada" name="llegada" type="date" required/></label>
    <label>Fecha de salida<input aria-label="Fecha de salida" name="salida" type="date" required/></label>
    <label>Huéspedes<select aria-label="Número de huéspedes" name="huespedes" defaultValue="2"><option value="1">1 huésped</option><option value="2">2 huéspedes</option><option value="3">3 huéspedes</option><option value="4">4 huéspedes</option></select></label>
    <button className="booking-submit" type="submit">Ver disponibilidad <ArrowRight size={17}/></button>
    <p className="booking-note"><ShieldCheck size={14}/> Reserva directa, sin cargos ocultos</p>
  </form>;
}

export function Hero() {
  const [active, setActive] = useState(0);
  return <section className="hero" id="inicio"><div className="hero-image" style={{ backgroundImage: `linear-gradient(90deg, rgba(23,39,28,.55), rgba(23,39,28,.06)), url('${heroImages[active]}')` }} role="img" aria-label="Posada boutique rodeada de jardines tropicales" />
    <div className="hero-copy"><span className="hero-kicker"><span/> UN REFUGIO EN EL CORAZÓN DE EL SALVADOR</span><h1>El tiempo<br/>aquí <em>florece.</em></h1><p>Una posada íntima entre jardines, café recién hecho y la calidez de sentirte en casa.</p><a className="hero-link" href="#habitaciones">Descubre la posada <ArrowDown size={15}/></a><div className="hero-dots" aria-label="Cambiar fotografía">{heroImages.map((_, i) => <button key={i} aria-label={`Ver fotografía ${i + 1}`} aria-pressed={active === i} onClick={() => setActive(i)}/>)}</div></div>
    <ReservationForm/><span className="hero-caption">01 — Un rincón para volver a ti</span>
  </section>;
}

export function Benefits() {
  const items = [[<Heart key="i"/>, "Mejor tarifa", "garantizada"], [<Sparkles key="i"/>, "Sin cargos", "de plataformas"], [<Coffee key="i"/>, "Check-in", "flexible"], [<Coffee key="i"/>, "Café salvadoreño", "de bienvenida"]];
  return <section className="benefits" aria-label="Beneficios de reservar directamente">{items.map(([icon, a, b]) => <div className="benefit" key={String(a)}><span className="benefit-icon">{icon}</span><span>{a}<br/><strong>{b}</strong></span></div>)}</section>;
}

export function RoomsSection({ rooms }: { rooms: RoomListing[] }) {
  return <section className="section rooms-section" id="habitaciones"><div className="section-heading"><div><span className="eyebrow">Descansa a tu manera</span><h2>Un lugar para<br/><em>sentirte en casa.</em></h2></div><p>Cada rincón tiene su propia historia. Encuentra el espacio que se siente hecho para ti.</p></div><div className={rooms.length === 2 ? "room-grid is-pair" : "room-grid"}>{rooms.map((room, index) => <Link className="room-card" href={`/habitaciones/${room.slug}`} key={room.slug}><div className="room-photo"><Image src={room.image} alt={`Interior de ${room.name}`} fill sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 33vw" loading="lazy"/><span className="room-number">0{index + 1} / 0{rooms.length}</span><span className="room-arrow"><ArrowUpRight size={18}/></span></div><div className="room-meta"><div><h3>{room.name}</h3><p>Hasta {room.guests} huéspedes</p></div><span className="room-price">Desde <strong>${room.basePrice}</strong><br/>por noche</span></div><div className="feature-list">{room.features.map(feature => <span key={feature}>{feature}</span>)}</div></Link>)}</div><SharedArea/></section>;
}

export function LocalSection() {
  return <section className="local-section" id="ubicacion"><div className="local-image"><Image src="https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1400&q=85" alt="Paisaje montañoso al amanecer en El Salvador" fill sizes="(max-width: 760px) 100vw, 50vw" loading="lazy"/><div className="image-stamp">CERCA, AUTÉNTICO<br/><strong>SIEMPRE LOCAL</strong></div></div><div className="local-copy"><span className="eyebrow">El Salvador, sin prisa</span><h2>Vive como<br/><em>un local.</em></h2><p>Los mejores recuerdos empiezan con una buena recomendación. Estos son algunos de nuestros lugares favoritos.</p><div className="recommendations">{recommendations.map(item => <article className="recommendation" key={item.title}><span className="recommendation-number">{item.icon}</span><div><span>{item.type}</span><h3>{item.title}</h3><p>{item.detail}</p></div><ArrowUpRight size={17}/></article>)}</div><a href="#ubicacion" className="text-link">Conoce nuestros alrededores <ArrowRight size={15}/></a></div></section>;
}

export function ReviewsSection() {
  return <section className="reviews-section" id="galeria"><div className="reviews-top"><div><span className="eyebrow">Palabras que nos alegran</span><h2>Se llevaron un<br/><em>pedacito de aquí.</em></h2></div><div className="rating"><div className="stars" aria-label="5 de 5 estrellas">{[1,2,3,4,5].map(n => <Star key={n} fill="currentColor" size={16}/>)}</div><strong>4.98 <span>/ 5</span></strong><p>Basado en 128 estadías felices</p></div></div><div className="review-grid">{reviews.map((review, i) => <article className="review-card" key={review.name}><div className="review-stars" aria-label="5 de 5 estrellas">★★★★★</div><blockquote>“{review.quote}”</blockquote><div className="review-person"><span className="avatar">{review.name.charAt(0)}</span><div><strong>{review.name}</strong><span>{review.origin}</span></div><small>{review.stay}</small></div></article>)}</div></section>;
}

export function FinalCta() {
  return <section className="final-cta" id="politicas"><div className="cta-leaf">✳</div><span className="eyebrow">Tu próxima historia te espera</span><h2>Reserva directo<br/>y <em>ahorra.</em></h2><p>El mejor precio y un detalle de bienvenida con sabor a El Salvador.</p><a href="/reservar" className="cta-button">Reserva tu estadía <ArrowRight size={17}/></a><span className="cta-footnote">Mejor tarifa garantizada · Sin cargos adicionales</span></section>;
}

export function SiteFooter() {
  return <footer className="footer" id="contacto"><div className="footer-main"><div><Link href="/" className="brand footer-brand"><span className="brand-mark">h.</span><span>Posada <em>El Hojuiste</em></span></Link><p>Un refugio cálido para vivir<br/>El Salvador desde el corazón.</p></div><div className="footer-contact"><span className="eyebrow">Aquí estamos</span><a href="tel:+50366747785">+503 6674 7785</a><a href="mailto:posadahojuiste@gmail.com">posadahojuiste@gmail.com</a><span>5a Calle Poniente, Suchitoto, El Salvador</span></div><div className="footer-links"><span className="eyebrow">Enlaces</span><a href="/habitaciones">Habitaciones</a><a href="/galeria">Galería</a><a href="/politicas">Políticas de estadía</a></div><a className="footer-wa" href={wa} target="_blank" rel="noreferrer">Hablemos por WhatsApp <ArrowUpRight size={16}/></a></div><div className="footer-bottom"><span>© 2025 Posada El Hojuiste. Hecho con cariño en El Salvador.</span><span>Hospitalidad con raíces.</span></div><a className="floating-wa" href={wa} target="_blank" rel="noreferrer" aria-label="Escríbenos por WhatsApp"><span>WhatsApp</span><ArrowUpRight size={18}/></a></footer>;
}
