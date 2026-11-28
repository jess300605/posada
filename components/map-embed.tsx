import { MapPin, MapPinned } from "lucide-react";

export function MapEmbed() {
  return (
    <section className="map-embed" aria-label="Espacio reservado para el mapa interactivo">
      <div className="map-embed-grid" aria-hidden="true" />
      <span className="map-embed-orbit map-embed-orbit-one" aria-hidden="true" />
      <span className="map-embed-orbit map-embed-orbit-two" aria-hidden="true" />
      <div className="map-embed-marker"><MapPin size={20} fill="currentColor" /></div>
      <div className="map-embed-card"><MapPinned size={18} /><div><strong>Mapa interactivo</strong><span>Ubicación exacta por confirmar</span></div></div>
      <span className="map-embed-caption">Posada El Hojuiste · El Salvador</span>
    </section>
  );
}
