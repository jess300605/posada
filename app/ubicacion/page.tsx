import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CarFront, CircleParking, MapPin } from "lucide-react";
import { MapEmbed } from "@/components/map-embed";
import { SiteFooter, SiteHeader } from "@/components/posada-site";

export const metadata: Metadata = {
  title: "Ubicación y cómo llegar | Posada El Hojuiste",
  description: "Encuentra Posada El Hojuiste en 5 calle Poniente, Suchitoto, El Salvador.",
};

export default function LocationPage() {
  return (
    <><SiteHeader /><main className="location-page">
      <Link className="booking-back-link" href="/"><ArrowLeft size={15} /> Volver a la posada</Link>
      <header className="location-intro"><span className="eyebrow">Suchitoto, El Salvador</span><h1>Encuéntranos<br /><em>en Suchitoto.</em></h1><p>Estamos en WXMC+V7G, 5 calle Poniente. Abre el mapa para obtener indicaciones desde tu ubicación.</p></header>
      <MapEmbed />
      <section className="nearby-section" aria-labelledby="nearby-title"><div className="nearby-heading"><div><span className="eyebrow">Nuestra dirección</span><h2 id="nearby-title">Te esperamos <em>aquí.</em></h2></div></div>
        <div className="nearby-table-wrap"><table className="nearby-table"><tbody><tr><th scope="row"><MapPin size={15} />Posada El Hojuiste</th><td>WXMC+V7G, 5 calle Poniente</td><td>Suchitoto, El Salvador</td></tr></tbody></table></div>
      </section>
      <section className="arrival-directions" aria-labelledby="directions-title"><div className="arrival-directions-heading"><span className="eyebrow">Tu llegada</span><h2 id="directions-title">Llega con <em>facilidad.</em></h2></div><div className="directions-grid">
        <article><span className="directions-icon"><CarFront size={19} /></span><h3>En carro</h3><p>Usa el código plus WXMC+V7G o abre el enlace del mapa para iniciar la navegación hacia la posada.</p></article>
        <article><span className="directions-icon"><CircleParking size={19} /></span><h3>¿Tienes preguntas?</h3><p>Contáctanos antes de tu llegada si necesitas coordinar algún detalle del viaje.</p><Link href="/contacto" className="text-link">Escribir al equipo <ArrowRight size={14} /></Link></article>
      </div></section>
      <div className="location-cta"><p>¿Listo para visitarnos?</p><Link href="/reservar">Consulta disponibilidad <ArrowRight size={15} /></Link></div>
    </main><SiteFooter /></>
  );
}
