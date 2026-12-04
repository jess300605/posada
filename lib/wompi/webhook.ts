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
  guestPhone: string | null;
  checkIn: string;
  checkOut: string;
  currency: string;
  roomName: string;
  publicToken: string;
};

export type EmailKind = "guest_confirmation" | "host_alert";

/** Motivos por los que alguien pudo pagar y NO quedar con reserva confirmada. */
export type PaymentIssueReason =
  | "booking_not_found"
  | "amount_or_approval_mismatch"
  | "not_real_transaction"
  | "booking_cancelled"
  | "dates_conflict";

export type PaymentIssue = {
  transactionId: string;
  bookingId: string | null;
  reason: PaymentIssueReason;
  amountPaid: number;
};

export interface WompiWebhookStore {
  claim(transactionId: string): Promise<"claimed" | "duplicate">;
  release(transactionId: string): Promise<void>;
  getBooking(id: string): Promise<StoredBooking | null>;
  /**
   * Debe ser un solo UPDATE ... WHERE id = $1 AND status IN ('pending','cancelled').
   * - "confirmed": quedó confirmada ahora.
   * - "unchanged": ya estaba confirmada.
   * - "conflict": la restricción de solapes (error 23P01) rechazó las fechas.
   */
  confirmBooking(id: string, paymentReference: string): Promise<"confirmed" | "unchanged" | "conflict">;
  recordEmailFailure(bookingId: string, kind: EmailKind, error: string): Promise<void>;
  /** Guarda en la tabla payment_issues para reembolsar o resolver a mano. */
  recordPaymentIssue(issue: PaymentIssue): Promise<void>;
}

export type WebhookDependencies = {
  rawBody: string;
  hashHeader: string | null;
  secret: string;
  store: WompiWebhookStore;
  /** true en producción: rechaza transacciones de prueba. */
  requireReal: boolean;
  verifyTransaction: (id: string) => Promise<{
    esAprobada: boolean;
    esReal: boolean;
    monto: number;
    codigoAutorizacion: string | null;
  }>;
  sendEmails: (booking: StoredBooking) => Promise<Array<{ kind: EmailKind; error: string | null }>>;
  /** Avisa al anfitrión (correo) de un pago con problema. Es opcional. */
  notifyIssue?: (issue: PaymentIssue) => Promise<void>;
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

/** Registra el problema y avisa al anfitrión. Nunca debe romper el webhook. */
async function raiseIssue(input: WebhookDependencies, issue: PaymentIssue): Promise<void> {
  try {
    await input.store.recordPaymentIssue(issue);
  } catch (error) {
    console.error("wompi_issue_record_failed", error instanceof Error ? error.message : "unknown");
  }
  try {
    await input.notifyIssue?.(issue);
  } catch (error) {
    console.error("wompi_issue_notify_failed", error instanceof Error ? error.message : "unknown");
  }
}

export async function handleWompiWebhook(input: WebhookDependencies): Promise<WebhookResponse> {
  const valid = await verifyWompiHash(input.rawBody, input.hashHeader, input.secret);
  if (!valid) return { status: 401, body: { ok: false, error: "invalid_signature" } };

  const payload = readPayload(input.rawBody);
  if (!payload) return { status: 400, body: { ok: false, error: "invalid_payload" } };

  const claim = await input.store.claim(payload.IdTransaccion);
  if (claim === "duplicate") return { status: 200, body: { ok: true, duplicate: true } };

  try {
    const approvedByWebhook = payload.ResultadoTransaccion === APPROVED_RESULT;
    if (!approvedByWebhook) return { status: 200, body: { ok: true, ignored: "not_approved" } };

    const bookingId = payload.EnlacePago.IdentificadorEnlaceComercio;
    const webhookPaid = paidCents(payload);
    const issueBase = { transactionId: payload.IdTransaccion, amountPaid: webhookPaid / 100 };

    const booking = await input.store.getBooking(bookingId);
    if (!booking) {
      await raiseIssue(input, { ...issueBase, bookingId: null, reason: "booking_not_found" });
      return { status: 200, body: { ok: true, ignored: "booking_not_found" } };
    }

    const transaction = await input.verifyTransaction(payload.IdTransaccion);

    // En producción, una transacción de prueba nunca confirma una reserva.
    if (input.requireReal && !transaction.esReal) {
      await raiseIssue(input, { ...issueBase, bookingId: booking.id, reason: "not_real_transaction" });
      return { status: 200, body: { ok: true, ignored: "not_real_transaction" } };
    }

    const expected = toCents(booking.total);
    const apiPaid = Math.round(transaction.monto * 100);
    const amountMatches = transaction.esAprobada && webhookPaid === expected && apiPaid === expected;

    if (!amountMatches) {
      await raiseIssue(input, { ...issueBase, bookingId: booking.id, reason: "amount_or_approval_mismatch" });
      return { status: 200, body: { ok: true, ignored: "amount_or_approval_mismatch" } };
    }

    const paymentReference = transaction.codigoAutorizacion || payload.CodigoAutorizacion || payload.IdTransaccion;

    // Una reserva "cancelled" puede reactivarse si las fechas siguen libres (pago tardío).
    // Si ya no lo están, confirmBooking devuelve "conflict" y queda como incidencia.
    const confirmation = await input.store.confirmBooking(booking.id, paymentReference);

    if (confirmation === "conflict") {
      await raiseIssue(input, {
        ...issueBase,
        bookingId: booking.id,
        reason: booking.status === "cancelled" ? "booking_cancelled" : "dates_conflict",
      });
      return { status: 200, body: { ok: true, ignored: "dates_conflict" } };
    }

    if (confirmation === "confirmed") {
      let results: Array<{ kind: EmailKind; error: string | null }>;
      try {
        results = await input.sendEmails({ ...booking, status: "confirmed" });
      } catch (error) {
        // Un fallo de correo no debe revertir la reserva ni perderse: se registra para reintento.
        const message = error instanceof Error ? error.message : "email_failed";
        results = [
          { kind: "guest_confirmation", error: message },
          { kind: "host_alert", error: message },
        ];
      }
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
