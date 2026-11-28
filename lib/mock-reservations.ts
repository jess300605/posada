import type { BookingPriceBreakdown } from "@/lib/pricing";

export type MockReservation = {
  id: string;
  reference: string;
  status: "processing" | "confirmed" | "failed";
  readyAt: number;
  arrival: string;
  departure: string;
  roomName: string;
  guests: number;
  price: BookingPriceBreakdown;
};

type ReservationRuntime = typeof globalThis & {
  __posadaMockReservations?: Map<string, MockReservation>;
};

const runtime = globalThis as ReservationRuntime;
export const mockReservations = runtime.__posadaMockReservations ??= new Map<string, MockReservation>();

export function addMockReservation(reservation: MockReservation) {
  mockReservations.set(reservation.id, reservation);
  if (mockReservations.size > 500) {
    const oldestId = mockReservations.keys().next().value;
    if (oldestId) mockReservations.delete(oldestId);
  }
}
