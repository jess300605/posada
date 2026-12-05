"use client";

import Image from "next/image";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { recommendations } from "@/lib/data";
import "@/components/local-showcase.css";

const FALLBACK_IMAGE = "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=1400&q=85";

const pad = (value: number) => String(value).padStart(2, "0");

export function LocalShowcase() {
  const [active, setActive] = useState(0);
  const [failedImages, setFailedImages] = useState<number[]>([]);
  const total = recommendations.length;
  const place = recommendations[active];
  const imageSrc = failedImages.includes(active) ? FALLBACK_IMAGE : place.image;

  const markImageFailed = () =>
    setFailedImages(current => (current.includes(active) ? current : [...current, active]));

  return (
    <section className="local-section" id="ubicacion">
      <div className="local-gallery">
        <a
          className="local-slide"
          href={place.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Abrir ${place.title} en Google Maps, se abre en una nueva pestaña`}
        >
          <Image
            src={imageSrc}
            alt=""
            fill
            sizes="(max-width: 760px) 100vw, 50vw"
            className="local-slide-image"
            onError={markImageFailed}
          />
          <span className="local-caption">
            <span>{place.title}</span>
            <strong>Ver ubicación en Maps <ArrowUpRight size={14} aria-hidden /></strong>
          </span>
        </a>
        <div className="local-controls">
          <button type="button" aria-label="Lugar anterior" onClick={() => setActive(i => (i - 1 + total) % total)}>
            <ChevronLeft size={16} aria-hidden />
          </button>
          <span aria-live="polite">{pad(active + 1)} - {pad(total)}</span>
          <button type="button" aria-label="Lugar siguiente" onClick={() => setActive(i => (i + 1) % total)}>
            <ChevronRight size={16} aria-hidden />
          </button>
        </div>
      </div>

      <div className="local-copy">
        <span className="eyebrow">El Salvador, sin prisa</span>
        <h2>Vive como<br/><em>un local.</em></h2>
        <p>Los mejores recuerdos empiezan con una buena recomendación. Estos son algunos de nuestros lugares favoritos en Suchitoto.</p>
        <ol className="recommendations">
          {recommendations.map((item, index) => (
            <li key={item.title}>
              <a
                className="recommendation"
                href={item.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-active={index === active}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                aria-label={`${item.title}, abrir en Google Maps, se abre en una nueva pestaña`}
              >
                <span className="recommendation-number">{pad(index + 1)}</span>
                <div>
                  <span>{item.category}</span>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
                <ArrowUpRight className="recommendation-arrow" size={17} aria-hidden />
              </a>
            </li>
          ))}
        </ol>
        <a href="#ubicacion" className="text-link">Conoce nuestros alrededores <ArrowRight size={15} /></a>
      </div>
    </section>
  );
}
