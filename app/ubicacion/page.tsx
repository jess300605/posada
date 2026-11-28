import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CarFront, CircleParking, Clock3, MapPin, Signpost } from "lucide-react";
import { MapEmbed } from "@/components/map-embed";
import { SiteFooter, SiteHeader } from "@/components/posada-site";

export const metadata: Metadata = {
  title: "Ubicación y cómo llegar | Posada El Hojuiste",
  description: "Consulta cómo llegar a Posada El Hojuiste y explora los sitios cercanos en El Salvador.",
};

const nearby = [
  { place: "Centro del pueblo", time: "Por confirmar", note: "Distancia y tiempo desde la posada" },
  { place: "Aeropuerto Internacional", time: "Por confirmar", note: "Aeropuerto de referencia por confirmar" },
  { place: "Lago o reserva natural", time: "Por confirmar", note: "Punto de interés más cercano por confirmar" },
  { place: "Restaurantes", time: "Por confirmar", note: "Opciones y tiempos sujetos a ubicación exacta" },
];

export default function LocationPage() {
  return (
    <><SiteHeader /><main className="location-page">
      <Link className="booking-back-link" href="/"><ArrowLeft size={15} /> Volver a la posada</Link>
      <header className="location-intro"><span className="eyebrow">El Salvador, sin prisa</span><h1>Encuéntranos<br /><em>entre lo auténtico.</em></h1><p>Estamos preparando la guía exacta para que tu llegada sea sencilla. La dirección y los tiempos se actualizarán cuando la posada los confirme.</p></header>
      <MapEmbed />
      <section className="nearby-section" aria-labelledby="nearby-title"><div className="nearby-heading"><div><span className="eyebrow">A un paso de aquí</span><h2 id="nearby-title">Lo que hay <em>cerca.</em></h2></div><span className="confirmation-pending"><Clock3 size={13} /> Datos por confirmar</span></div>
        <div className="nearby-table-wrap"><table className="nearby-table"><thead><tr><th scope="col">Lugar</th><th scope="col">Tiempo estimado</th><th scope="col">Nota</th></tr></thead><tbody>{nearby.map((item) => <tr key={item.place}><th scope="row"><MapPin size={15} />{item.place}</th><td><span className="nearby-pending">{item.time}</span></td><td>{item.note}</td></tr>)}</tbody></table></div>
        <p className="location-disclaimer">Los tiempos, destinos y rutas son marcadores editoriales; no se deben usar para planificar el viaje hasta que la posada confirme la ubicación exacta.</p>
      </section>
      <section className="arrival-directions" aria-labelledby="directions-title"><div className="arrival-directions-heading"><span className="eyebrow">Tu llegada</span><h2 id="directions-title">El camino, <em>paso a paso.</em></h2></div><div className="directions-grid">
        <article><span className="directions-icon"><CarFront size={19} /></span><h3>En carro</h3><p>La ruta principal, indicaciones de último tramo y enlace de navegación se compartirán al confirmar la dirección.</p><span className="confirmation-pending">Ruta por confirmar</span></article>
        <article><span className="directions-icon"><Signpost size={19} /></span><h3>Puntos de referencia</h3><p>El pueblo, los cruces y el punto de llegada se añadirán cuando el equipo de la posada valide los datos.</p><span className="confirmation-pending">Referencias por confirmar</span></article>
        <article><span className="directions-icon"><CircleParking size={19} /></span><h3>Estacionamiento</h3><p>Consulta disponibilidad y condiciones de estacionamiento directamente con la posada antes de tu viaje.</p><Link href="/contacto" className="text-link">Preguntar al equipo <ArrowRight size={14} /></Link></article>
      </div></section>
      <div className="location-cta"><p>¿Necesitas indicaciones para organizar tu visita?</p><Link href="/contacto">Escríbenos <ArrowRight size={15} /></Link></div>
    </main><SiteFooter /></>
  );
}
