import { MapPin, MapPinned } from "lucide-react";

const address = "WXMC+V7G, 5 calle Poniente, Suchitoto, El Salvador";
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export function MapEmbed() {
  return (
    <section className="map-embed" aria-label="Ubicación de Posada El Hojuiste en Suchitoto">
      <div className="map-embed-grid" aria-hidden="true" />
      <span className="map-embed-orbit map-embed-orbit-one" aria-hidden="true" />
      <span className="map-embed-orbit map-embed-orbit-two" aria-hidden="true" />
      <div className="map-embed-marker"><MapPin size={20} fill="currentColor" /></div>
      <a className="map-embed-card" href={mapsUrl} target="_blank" rel="noreferrer"><MapPinned size={18} /><div><strong>Cómo llegar</strong><span>WXMC+V7G · Suchitoto</span></div></a>
      <span className="map-embed-caption">Posada El Hojuiste · 5 calle Poniente</span>
    </section>
  );
}
