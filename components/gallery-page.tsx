"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { galleryCategories, galleryPhotos } from "@/lib/data";
import { SiteFooter, SiteHeader } from "@/components/posada-site";

export function GalleryPage() {
  const [category, setCategory] = useState<(typeof galleryCategories)[number]>("Todas");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const pinchStart = useRef<number | null>(null);
  const visiblePhotos = category === "Todas" ? galleryPhotos : galleryPhotos.filter((photo) => photo.category === category);
  const activePhoto = activeIndex === null ? null : visiblePhotos[activeIndex];

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
    setZoom(1);
  }, []);
  const movePhoto = useCallback((direction: number) => {
    setActiveIndex((current) => current === null ? null : (current + direction + visiblePhotos.length) % visiblePhotos.length);
    setZoom(1);
  }, [visiblePhotos.length]);

  useEffect(() => {
    if (!activePhoto) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowRight") movePhoto(1);
      if (event.key === "ArrowLeft") movePhoto(-1);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [activePhoto, closeLightbox, movePhoto]);

  function handleTouchMove(event: React.TouchEvent<HTMLDivElement>) {
    if (event.touches.length < 2) return;
    event.preventDefault();
    const distance = Math.hypot(event.touches[0].clientX - event.touches[1].clientX, event.touches[0].clientY - event.touches[1].clientY);
    if (pinchStart.current !== null) setZoom((current) => Math.min(3, Math.max(1, current * distance / pinchStart.current!)));
    pinchStart.current = distance;
  }

  return <><SiteHeader/><main className="gallery-page"><div className="gallery-intro"><Link href="/" className="gallery-back"><ArrowLeft size={15}/> Volver a la posada</Link><span className="eyebrow">Un vistazo a nuestra casa</span><h1>Momentos<br/><em>que se quedan.</em></h1><p>Jardines que invitan a bajar el ritmo, espacios hechos para descansar y paisajes que se abren al horizonte.</p></div>
    <div className="gallery-tabs" role="group" aria-label="Filtrar fotografías por categoría">{galleryCategories.map((item) => <button key={item} type="button" aria-pressed={category === item} className={category === item ? "is-active" : ""} onClick={() => { setCategory(item); setActiveIndex(null); }}>{item}</button>)}</div>
    <div className="gallery-masonry">{visiblePhotos.map((photo, index) => <button className="gallery-tile" key={`${photo.src}-${index}`} type="button" onClick={() => { setActiveIndex(index); setZoom(1); }} aria-label={`Abrir fotografía: ${photo.alt}`}><span className="gallery-tile-image" style={{ aspectRatio: photo.ratio }}><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1000px) 50vw, 33vw"/></span><span className="gallery-tile-caption">{photo.category}</span></button>)}</div>
  </main><SiteFooter/>
    {activePhoto && <div className="lightbox" role="dialog" aria-modal="true" aria-label={`Fotografía: ${activePhoto.alt}`} onClick={(event) => { if (event.target === event.currentTarget) closeLightbox(); }}><button type="button" className="lightbox-close" onClick={closeLightbox} aria-label="Cerrar fotografía"><X/></button><button type="button" className="lightbox-arrow lightbox-prev" onClick={() => movePhoto(-1)} aria-label="Fotografía anterior"><ArrowLeft/></button><div className="lightbox-frame" onTouchStart={(event) => { if (event.touches.length === 2) pinchStart.current = Math.hypot(event.touches[0].clientX - event.touches[1].clientX, event.touches[0].clientY - event.touches[1].clientY); }} onTouchMove={handleTouchMove} onTouchEnd={() => { pinchStart.current = null; }}><Image src={activePhoto.src} alt={activePhoto.alt} fill sizes="100vw" priority style={{ objectFit: "contain", transform: `scale(${zoom})`, transition: "transform 120ms ease-out" }}/></div><button type="button" className="lightbox-arrow lightbox-next" onClick={() => movePhoto(1)} aria-label="Fotografía siguiente"><ArrowRight/></button><div className="lightbox-caption"><span>{activePhoto.alt}</span><span>{activeIndex! + 1} / {visiblePhotos.length}</span></div></div>}
  </>;
}
