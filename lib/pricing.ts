/**
 * Precio de una estadía, calculado solo en el servidor.
 *
 * El Salvador: IVA del 13% sobre hospedaje + limpieza, y contribución
 * especial del 5% sobre el hospedaje (Ley de Turismo). Los porcentajes
 * están en lib/pricing.ts para que un cambio de tarifa no viva en el cliente.
 *
 * Una noche usa la tarifa de temporada si start_date <= noche <= end_date.
 * Sin temporada, una persona paga singleGuestRate y dos o más pagan baseRate.
 * Si dos temporadas cubren la misma noche, el cálculo se detiene: el precio
 * sería ambiguo. Las noches van de check_in inclusive a check_out exclusive.
 */

export const IVA_BASIS_POINTS = 1300;
export const TOURISM_BASIS_POINTS = 500;

export type SeasonRate = {
  startDate: string;
  endDate: string;
  nightlyRate: number | string;
};

export type NightlyCharge = {
  date: string;
  rate: string;
};

export type PriceQuote = {
  nights: number;
  nightly: NightlyCharge[];
  subtotal: string;
  cleaningFee: string;
  iva: string;
  tourismFee: string;
  total: string;
  currency: "USD";
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function toCents(value: number | string): number {
  const text = String(value).trim();
  const negative = text.startsWith("-");
  const unsigned = negative ? text.slice(1) : text;
  const [whole, fraction = ""] = unsigned.split(".");
  if (!/^\d+$/.test(whole) || !/^\d*$/.test(fraction)) {
    throw new Error("invalid_amount");
  }
  const cents = Number(whole) * 100 + Number((fraction + "00").slice(0, 2));
  return negative ? -cents : cents;
}

export function fromCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  return `${sign}${Math.trunc(absolute / 100)}.${String(absolute % 100).padStart(2, "0")}`;
}

function percent(cents: number, basisPoints: number): number {
  return Math.round((cents * basisPoints) / 10_000);
}

export function enumerateNights(checkIn: string, checkOut: string): string[] {
  if (!DATE.test(checkIn) || !DATE.test(checkOut)) throw new Error("invalid_date");
  const cursor = new Date(`${checkIn}T00:00:00Z`);
  const end = new Date(`${checkOut}T00:00:00Z`);
  if (Number.isNaN(cursor.getTime()) || Number.isNaN(end.getTime()) || cursor >= end) {
    throw new Error("invalid_range");
  }

  const nights: string[] = [];
  while (cursor < end) {
    nights.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    if (nights.length > 366) throw new Error("stay_too_long");
  }
  return nights;
}

function rateForNight(night: string, baseRateCents: number, seasons: SeasonRate[]): number {
  const matches = seasons.filter((season) => season.startDate <= night && night <= season.endDate);
  if (matches.length > 1) throw new Error("overlapping_season");
  if (matches.length === 1) return toCents(matches[0].nightlyRate);
  return baseRateCents;
}

export function quoteStay(input: {
  checkIn: string;
  checkOut: string;
  guests: number;
  baseRate: number | string;
  singleGuestRate: number | string;
  cleaningFee: number | string;
  seasons?: SeasonRate[];
}): PriceQuote {
  if (!Number.isInteger(input.guests) || input.guests < 1) throw new Error("invalid_guests");
  const nights = enumerateNights(input.checkIn, input.checkOut);
  const baseRateCents = toCents(input.baseRate);
  const singleGuestRateCents = toCents(input.singleGuestRate);
  const cleaningFeeCents = toCents(input.cleaningFee);
  if (baseRateCents < 0 || singleGuestRateCents < 0 || cleaningFeeCents < 0) {
    throw new Error("invalid_amount");
  }

  const fallbackRateCents = input.guests === 1 ? singleGuestRateCents : baseRateCents;
  const nightly = nights.map((date) => ({
    date,
    rate: fromCents(rateForNight(date, fallbackRateCents, input.seasons ?? [])),
  }));
  const subtotalCents = nightly.reduce((sum, night) => sum + toCents(night.rate), 0);
  const tourismFeeCents = percent(subtotalCents, TOURISM_BASIS_POINTS);
  const ivaCents = percent(subtotalCents + cleaningFeeCents, IVA_BASIS_POINTS);
  const totalCents = subtotalCents + cleaningFeeCents + tourismFeeCents + ivaCents;

  return {
    nights: nights.length,
    nightly,
    subtotal: fromCents(subtotalCents),
    cleaningFee: fromCents(cleaningFeeCents),
    iva: fromCents(ivaCents),
    tourismFee: fromCents(tourismFeeCents),
    total: fromCents(totalCents),
    currency: "USD",
  };
}
