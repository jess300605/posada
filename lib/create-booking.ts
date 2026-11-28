import type { BookingSubmission } from "@/lib/booking-schema";

export type CreateBookingResult = {
  id: string;
};

export async function createBooking(data: BookingSubmission): Promise<CreateBookingResult> {
  const response = await fetch("/api/reservas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error("No se pudo iniciar la reserva.");
  return response.json() as Promise<CreateBookingResult>;
}
