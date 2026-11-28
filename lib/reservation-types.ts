import type { BookingPriceBreakdown } from "@/lib/pricing";

export type ReservationStatus = {
  id: string;
  reference: string;
  status: "processing" | "confirmed" | "failed";
  arrival: string;
  departure: string;
  roomName: string;
  guests: number;
  price: BookingPriceBreakdown;
};
