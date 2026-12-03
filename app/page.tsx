import { Benefits, FinalCta, Hero, LocalSection, ReviewsSection, RoomsSection, SiteFooter, SiteHeader } from "@/components/posada-site";
import { getRoomListings } from "@/lib/rooms";

export default async function HomePage() {
  const rooms = await getRoomListings();
  return <><SiteHeader/><main><Hero/><Benefits/><RoomsSection rooms={rooms}/><LocalSection/><ReviewsSection/><FinalCta/></main><SiteFooter/></>;
}
