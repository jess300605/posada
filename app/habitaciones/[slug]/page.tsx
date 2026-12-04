import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/posada-site";
import { RoomAvailabilityCalendar } from "@/components/room-availability-calendar";
import { getRoomAvailability } from "@/lib/availability";
import { getRoomListings } from "@/lib/rooms";

export default async function RoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const room = (await getRoomListings()).find((item) => item.slug === slug);
  if (!room) notFound();
  const availability = await getRoomAvailability(room.id);
  return <><SiteHeader/><main className="room-detail"><div className="room-detail-top"><Link href="/#habitaciones"><ArrowLeft size={16}/> Volver a habitaciones</Link><span>Elige tu rincón favorito</span></div><div className="detail-image"><Image src={room.image} alt={`Interior de ${room.name}`} fill priority sizes="100vw"/></div><div className="detail-content"><div><span className="eyebrow">Una estancia con encanto · Hasta {room.guests} huéspedes</span><h1>{room.name}</h1><p>{room.description}</p><h2>Lo que hace especial este espacio</h2><ul>{room.features.map((feature) => <li key={feature}><Check size={17}/>{feature}</li>)}</ul></div><aside className="detail-booking"><span>Desde</span><strong>${room.basePrice}<small> / noche</small></strong><p>Mejor tarifa reservando directamente con nosotros.</p><Link href={`/reservar?room=${room.slug}`}>Consultar disponibilidad <ArrowRight size={16}/></Link><small>Sin cargos de plataformas</small></aside></div><section className="room-availability" aria-labelledby="room-availability-heading"><div className="room-availability-title"><span className="eyebrow">Fechas</span><h2 id="room-availability-heading">Disponibilidad</h2><p>Los días en verde están libres y los días en rojo ya están reservados.</p></div><RoomAvailabilityCalendar roomName={room.name} today={availability.today} bookedRanges={availability.bookedRanges}/></section></main><SiteFooter/></>;
}
