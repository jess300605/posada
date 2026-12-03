/** Reglas de contacto compartidas por el formulario y la API de reservas. */
export const ARRIVAL_TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const PHONE_PATTERN = /^\+?[0-9\s()-]{8,40}$/;

export function isValidPhone(value: string): boolean {
  return PHONE_PATTERN.test(value.trim());
}
