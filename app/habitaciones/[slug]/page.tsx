import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BriefcaseBusiness, CarFront, ChefHat, ShowerHead, Snowflake, Wifi } from "lucide-react";
import { rooms } from "@/lib/data";
import { AvailabilityCalendar } from "@/components/availability-calendar";
import { SiteFooter, SiteHeader } from "@/components/posada-site";

export function generateStaticParams() { return rooms.map(({ slug }) => ({ slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const room = rooms.find((item) => item.slug === slug);
  return { title: room ? `${room.name} | Posada El Hojuiste` : "Habitación | Posada El Hojuiste", description: room?.description };
}

const amenityIcons = [Wifi, Snowflake, ChefHat, BriefcaseBusiness, CarFront, ShowerHead];

export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const room = rooms.find((item) => item.slug === slug);
  if (!room) notFound();
  return <><SiteHeader/><main className="room-detail room-detail-page"><div className="room-detail-top"><Link href="/#habitaciones"><ArrowLeft size={16}/> Volver a habitaciones</Link><span>Elige tu rincón favorito</span></div><div className="room-overview"><div><span className="eyebrow">Una estancia con encanto</span><h1>{room.name}</h1><p>{room.description}</p></div><aside className="room-rate"><span>Desde</span><strong>${room.price}<small> / noche</small></strong><Link href={`/reservar?room=${room.slug}`}>Consultar disponibilidad <ArrowRight size={16}/></Link></aside></div><div className="room-facts"><span>{room.area} m²</span><span>{room.beds}</span><span>Hasta {room.guests} huéspedes</span></div><div className="room-photo-grid">{room.photos.map((photo, index) => <div className={`room-photo-frame room-photo-${index + 1}`} key={photo}><Image src={photo} alt={`${room.name}, vista ${index + 1}`} fill priority={index === 0} sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 40vw"/></div>)}</div><div className="room-details-grid"><section className="room-amenities"><span className="eyebrow">Todo lo que necesitas</span><h2>Comodidad, sin complicaciones.</h2><div className="amenity-grid">{room.amenities.map((amenity, index) => { const Icon = amenityIcons[index]; return <div className="amenity-item" key={amenity}><Icon size={19}/><span>{amenity}{amenity === "Wi-Fi" && <small>{room.wifiSpeed} de velocidad</small>}</span></div>; })}</div></section><AvailabilityCalendar occupiedDates={room.occupiedDates}/></div></main><div className="mobile-room-booking"><Link href={`/reservar?room=${room.slug}`}>Reservar esta habitación <ArrowRight size={17}/></Link></div><SiteFooter/></>;
}
