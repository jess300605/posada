import type { Metadata } from "next";
import { GalleryPage } from "@/components/gallery-page";

export const metadata: Metadata = {
  title: "Galería | Posada El Hojuiste",
  description: "Explora los jardines, habitaciones y paisajes de Posada El Hojuiste.",
};

export default function Page() {
  return <GalleryPage />;
}
