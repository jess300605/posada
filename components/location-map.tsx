import { ArrowUpRight, MapPin } from "lucide-react";
import "@/components/inner-pages.css";

const MAP_EMBED_URL = "https://www.google.com/maps?q=13.9347351,-89.0321845&z=17&output=embed";
const MAP_DIRECTIONS_URL = "https://maps.app.goo.gl/NEvZyK8trBQKZMnj7";

export function LocationMap() {
  return (
    <section className="inner-section" aria-labelledby="ubicacion-titulo">
      <div className="map-layout">
        <div className="map-copy">
          <span className="eyebrow">Cómo llegar</span>
          <h2 id="ubicacion-titulo">Estamos en Suchitoto.</h2>
          <p>
            Rodeados de cafeterías, restaurantes y el parque infantil del centro. Abre la ruta en Google Maps para llegar directo a la puerta.
          </p>
          <p className="map-address">
            <MapPin size={16} aria-hidden="true" /> 5a Calle Poniente, Suchitoto, El Salvador
          </p>
          <div className="map-actions">
            <a className="inner-button" href={MAP_DIRECTIONS_URL} target="_blank" rel="noreferrer">
              Abrir en Google Maps <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
        <iframe
          className="map-frame"
          title="Mapa de ubicación de Posada El Hojuiste"
          src={MAP_EMBED_URL}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </section>
  );
}
