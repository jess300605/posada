import Image from "next/image";
import "@/components/inner-pages.css";

export type GalleryPhoto = {
  src: string;
  alt: string;
  caption: string;
};

export function GalleryGrid({ photos }: { photos: GalleryPhoto[] }) {
  return (
    <section className="inner-section" aria-label="Fotografías de la posada">
      <ul className="gallery-grid">
        {photos.map(photo => (
          <li key={photo.src}>
            <figure className="gallery-item">
              <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1000px) 50vw, 33vw" style={{ objectFit: "cover" }} loading="lazy" />
              <figcaption>{photo.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
