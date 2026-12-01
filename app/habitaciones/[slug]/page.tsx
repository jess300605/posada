import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { rooms } from "@/lib/data";
import { SiteFooter, SiteHeader } from "@/components/posada-site";

export function generateStaticParams() { return rooms.map(({ slug }) => ({ slug })); }

export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const room = rooms.find((item) => item.slug === slug);
  if (!room) notFound();
  return <><SiteHeader/><main className="room-detail"><div className="room-detail-top"><Link href="/#habitaciones"><ArrowLeft size={16}/> Volver a habitaciones</Link><span>Elige tu rincón favorito</span></div><div className="detail-image"><Image src={room.image} alt={`Interior de ${room.name}`} fill priority sizes="100vw"/></div><div className="detail-content"><div><span className="eyebrow">Una estancia con encanto · Hasta {room.guests} huéspedes</span><h1>{room.name}</h1><p>{room.description}</p><h2>Lo que hace especial este espacio</h2><ul>{room.features.map((feature) => <li key={feature}><Check size={17}/>{feature}</li>)}</ul></div><aside className="detail-booking"><span>Desde</span><strong>${room.price}<small> / noche</small></strong><p>Mejor tarifa reservando directamente con nosotros.</p><Link href={`/reservar?room=${room.slug}`}>Consultar disponibilidad <ArrowRight size={16}/></Link><small>Sin cargos de plataformas</small></aside></div></main><SiteFooter/></>;
}
