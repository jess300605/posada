import { z } from "zod";
import { rooms } from "@/lib/data";
import { MINIMUM_STAY_NIGHTS } from "@/lib/pricing";

function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function isValidDateKey(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00`);
  return Number.isFinite(date.getTime()) && toDateKey(date) === value;
}

export const bookingSchema = z.object({
  room: z.string().min(1, "Selecciona una habitación."),
  arrival: z.string().min(1, "Selecciona tu fecha de llegada."),
  departure: z.string().min(1, "Selecciona tu fecha de salida."),
  guests: z.number().int("Selecciona un número válido de huéspedes.").min(1, "Debe alojarse al menos una persona."),
  fullName: z.string().trim().min(2, "Escribe tu nombre completo.").max(100, "El nombre es demasiado largo."),
  email: z.email("Escribe un correo electrónico válido."),
  phone: z.string().trim().min(7, "Escribe un número de WhatsApp o teléfono válido.").max(24, "El número es demasiado largo."),
  arrivalTime: z.string().min(1, "Indica una hora estimada de llegada."),
  specialRequests: z.string().max(500, "Máximo 500 caracteres."),
  acceptsPolicies: z.boolean().refine((accepted) => accepted, "Debes aceptar las reglas de casa y la política de cancelación."),
}).superRefine((data, context) => {
  const selectedRoom = rooms.find((room) => room.slug === data.room);
  if (!selectedRoom) {
    context.addIssue({ code: "custom", path: ["room"], message: "Selecciona una habitación válida." });
    return;
  }
  if (data.guests > selectedRoom.guests) {
    context.addIssue({ code: "custom", path: ["guests"], message: `Esta habitación admite hasta ${selectedRoom.guests} huéspedes.` });
  }
  if (!isValidDateKey(data.arrival) || !isValidDateKey(data.departure)) {
    context.addIssue({ code: "custom", path: ["arrival"], message: "Selecciona fechas válidas para tu estadía." });
    return;
  }

  const today = toDateKey(new Date());
  if (data.arrival < today) context.addIssue({ code: "custom", path: ["arrival"], message: "La fecha de llegada no puede ser anterior a hoy." });
  if (data.departure <= data.arrival) context.addIssue({ code: "custom", path: ["departure"], message: "La salida debe ser posterior a la llegada." });

  const arrivalDate = new Date(`${data.arrival}T12:00:00`);
  const departureDate = new Date(`${data.departure}T12:00:00`);
  const nights = Math.round((departureDate.getTime() - arrivalDate.getTime()) / 86400000);
  if (nights > 0 && nights < MINIMUM_STAY_NIGHTS) {
    context.addIssue({ code: "custom", path: ["departure"], message: `La estadía mínima es de ${MINIMUM_STAY_NIGHTS} noches.` });
  }

  const occupied = new Set(selectedRoom.occupiedDates);
  const cursor = new Date(arrivalDate);
  while (cursor < departureDate) {
    if (occupied.has(toDateKey(cursor))) {
      context.addIssue({ code: "custom", path: ["arrival"], message: "Una o más noches seleccionadas ya no están disponibles." });
      break;
    }
    cursor.setDate(cursor.getDate() + 1);
  }
});

export type BookingSubmission = z.infer<typeof bookingSchema>;
