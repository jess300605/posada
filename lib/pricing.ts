export const CLEANING_FEE_USD = 25;
export const IVA_RATE = 0.13;
export const TOURISM_CONTRIBUTION_RATE = 0.05;
export const MINIMUM_STAY_NIGHTS = 2;

export type BookingPrice = {
  nightlyRate: number;
  nights: number;
  cleaningFee?: number;
};

export type BookingPriceBreakdown = {
  nightlyRate: number;
  nights: number;
  nightsSubtotal: number;
  cleaningFee: number;
  taxableSubtotal: number;
  iva: number;
  tourismContribution: number;
  total: number;
};

function roundToCents(amount: number) {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

// This display estimate is not authoritative; the server must recalculate the amount before creating any payment.
export function calculateBookingPrice({
  nightlyRate,
  nights,
  cleaningFee = CLEANING_FEE_USD,
}: BookingPrice): BookingPriceBreakdown {
  const safeRate = Number.isFinite(nightlyRate) ? Math.max(0, nightlyRate) : 0;
  const safeNights = Number.isFinite(nights) ? Math.max(0, Math.floor(nights)) : 0;
  const safeCleaningFee = Number.isFinite(cleaningFee) ? Math.max(0, cleaningFee) : 0;
  const nightsSubtotal = roundToCents(safeRate * safeNights);
  const taxableSubtotal = roundToCents(nightsSubtotal + safeCleaningFee);
  const iva = roundToCents(taxableSubtotal * IVA_RATE);
  const tourismContribution = roundToCents(taxableSubtotal * TOURISM_CONTRIBUTION_RATE);

  return {
    nightlyRate: safeRate,
    nights: safeNights,
    nightsSubtotal,
    cleaningFee: safeCleaningFee,
    taxableSubtotal,
    iva,
    tourismContribution,
    total: roundToCents(taxableSubtotal + iva + tourismContribution),
  };
}
