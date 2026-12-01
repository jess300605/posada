import { toCents } from "../pricing";
import { verifyWompiHash } from "./signature";

/**
 * Cuerpo documentado en https://docs.wompi.sv/webhook/definicion-webhook
 * ResultadoTransaccion "ExitosaAprobada" es el pago aprobado.
 * El monto cobrado se confirma además con GET /TransaccionCompra/{id}.
 */

export const APPROVED_RESULT = "ExitosaAprobada";

export type StoredBooking = {
  id: string;
  status: "pending" | "confirmed" | "cancelled";
  total: string | number;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  currency: string;
  roomName: string;
  publicToken: string;
};

export type EmailKind = "guest_confirmation" | "host_alert";

export interface WompiWebhookStore {
  claim(transactionId: string): Promise<"claimed" | "duplicate">;
  release(transactionId: string): Promise<void>;
  getBooking(id: string): Promise<StoredBooking | null>;
  confirmBooking(id: string, paymentReference: string): Promise<"confirmed" | "unchanged">;
  recordEmailFailure(bookingId: string, kind: EmailKind, error: string): Promise<void>;
}

export type WebhookDependencies = {
  rawBody: string;
  hashHeader: string | null;
  secret: string;
  store: WompiWebhookStore;
  verifyTransaction: (transactionId: string) => Promise<{ esAprobada: boolean; monto: number; codigoAutorizacion: string | null }>;
  sendEmails: (booking: StoredBooking) => Promise<Array<{ kind: EmailKind; error: string | null }>>;
};

export type WebhookResponse = { status: number; body: Record<string, unknown> };

type WompiPayload = {
  IdTransaccion: string;
  ResultadoTransaccion: string;
  Monto: number;
  Cantidad?: number;
  CodigoAutorizacion?: string | null;
  EnlacePago: { IdentificadorEnlaceComercio: string };
};

function readPayload(rawBody: string): WompiPayload | null {
  try {
    const value = JSON.parse(rawBody) as Partial<WompiPayload>;
    if (!value || typeof value.IdTransaccion !== "string" || typeof value.ResultadoTransaccion !== "string") return null;
    if (typeof value.Monto !== "number" || !value.EnlacePago?.IdentificadorEnlaceComercio) return null;
    return value as WompiPayload;
  } catch {
    return null;
  }
}

function paidCents(payload: WompiPayload): number {
  const quantity = payload.Cantidad && payload.Cantidad > 0 ? payload.Cantidad : 1;
  return Math.round(payload.Monto * quantity * 100);
}

export async function handleWompiWebhook(input: WebhookDependencies): Promise<WebhookResponse> {
  const valid = await verifyWompiHash(input.rawBody, input.hashHeader, input.secret);
  if (!valid) return { status: 401, body: { ok: false, error: "invalid_signature" } };

  const payload = readPayload(input.rawBody);
  if (!payload) return { status: 400, body: { ok: false, error: "invalid_payload" } };

  const claim = await input.store.claim(payload.IdTransaccion);
  if (claim === "duplicate") return { status: 200, body: { ok: true, duplicate: true } };

  try {
    const booking = await input.store.getBooking(payload.EnlacePago.IdentificadorEnlaceComercio);
    if (!booking) return { status: 200, body: { ok: true, ignored: "booking_not_found" } };

    const approvedByWebhook = payload.ResultadoTransaccion === APPROVED_RESULT;
    if (!approvedByWebhook) return { status: 200, body: { ok: true, ignored: "not_approved" } };

    const transaction = await input.verifyTransaction(payload.IdTransaccion);
    const expected = toCents(booking.total);
    const webhookPaid = paidCents(payload);
    const apiPaid = Math.round(transaction.monto * 100);
    const amountMatches = transaction.esAprobada && webhookPaid === expected && apiPaid === expected;

    if (!amountMatches) {
      return { status: 200, body: { ok: true, ignored: "amount_or_approval_mismatch" } };
    }

    if (booking.status !== "pending" && booking.status !== "confirmed") {
      return { status: 200, body: { ok: true, ignored: "booking_not_payable" } };
    }

    const paymentReference = transaction.codigoAutorizacion || payload.CodigoAutorizacion || payload.IdTransaccion;
    const confirmation = await input.store.confirmBooking(booking.id, paymentReference);
    if (confirmation === "confirmed") {
      const results = await input.sendEmails({ ...booking, status: "confirmed" });
      for (const result of results) {
        if (result.error) await input.store.recordEmailFailure(booking.id, result.kind, result.error);
      }
    }

    return { status: 200, body: { ok: true, confirmed: confirmation === "confirmed" } };
  } catch (error) {
    await input.store.release(payload.IdTransaccion);
    const message = error instanceof Error ? error.message : "webhook_failed";
    console.error("wompi_webhook", message);
    return { status: 500, body: { ok: false, error: "webhook_failed" } };
  }
}
