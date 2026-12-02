import { createHmac, timingSafeEqual } from "node:crypto";
import { toCents } from "../pricing";
import type { PurchaseTransaction } from "./client";
import type { EmailKind, PaymentIssue, StoredBooking, WompiWebhookStore } from "./webhook";

/**
 * Respaldo del webhook: al volver el huésped de Wompi, el servidor valida la
 * dirección de retorno y le pregunta directamente a Wompi si la transacción
 * fue aprobada. Confirma con las mismas reglas que el webhook.
 *
 * Seguridad (docs.wompi.sv/redirect-url/validar-parametros-url-redirect):
 * la URL de retorno de un enlace de pago trae un "hash" = HMAC-SHA256 (hex) de
 *   identificadorEnlaceComercio + idTransaccion + idEnlace + monto
 * con el API Secret como llave. Si el hash es válido, esos cuatro valores los
 * firmó Wompi juntos: la transacción pertenece a la reserva cuyo id es
 * identificadorEnlaceComercio. Además se comprueba contra la reserva del token.
 */

export type RedirectParams = {
  identificadorEnlaceComercio: string;
  idTransaccion: string;
  idEnlace: string;
  monto: string;
  hash: string;
};

export function verifyRedirectHash(params: RedirectParams, secret: string): boolean {
  const message = `${params.identificadorEnlaceComercio}${params.idTransaccion}${params.idEnlace}${params.monto}`;
  const expected = Buffer.from(createHmac("sha256", secret).update(message, "utf8").digest("hex"));
  const received = Buffer.from(params.hash.toLowerCase());
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export type VerifyOutcome =
  | "confirmed"
  | "already_confirmed"
  | "invalid_hash"
  | "wrong_booking"
  | "not_approved"
  | "not_real"
  | "amount_mismatch"
  | "conflict"
  | "duplicate";

export type VerifyDependencies = {
  booking: StoredBooking;
  redirect: RedirectParams;
  /** API Secret de Wompi (la llave del HMAC). */
  secret: string;
  store: WompiWebhookStore;
  /** true en producción: rechaza transacciones de prueba. */
  requireReal: boolean;
  fetchTransaction: (id: string) => Promise<PurchaseTransaction>;
  sendEmails: (booking: StoredBooking) => Promise<Array<{ kind: EmailKind; error: string | null }>>;
  notifyIssue?: (issue: PaymentIssue) => Promise<void>;
};

async function raiseIssue(input: VerifyDependencies, issue: PaymentIssue): Promise<void> {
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

export async function verifyAndConfirmBooking(input: VerifyDependencies): Promise<VerifyOutcome> {
  const { booking, redirect } = input;
  const transactionId = redirect.idTransaccion;

  // Ya confirmada (por el webhook o por una llamada anterior): no se consulta a Wompi.
  if (booking.status === "confirmed") return "already_confirmed";

  // 1. La dirección de retorno debe venir firmada por Wompi.
  if (!verifyRedirectHash(redirect, input.secret)) return "invalid_hash";

  // 2. Y debe corresponder a ESTA reserva.
  if (redirect.identificadorEnlaceComercio !== booking.id) {
    console.error("wompi_verify_wrong_booking", transactionId);
    return "wrong_booking";
  }

  // 3. Wompi confirma el estado real de la transacción.
  const transaction = await input.fetchTransaction(transactionId);

  // Puede que Wompi aún la esté procesando: no es un error, se reintenta desde la página.
  if (!transaction.esAprobada) return "not_approved";

  // Si Wompi también devuelve el identificador del enlace, debe coincidir.
  if (transaction.identificadorEnlaceComercio && transaction.identificadorEnlaceComercio !== booking.id) {
    console.error("wompi_verify_wrong_booking_api", transactionId);
    return "wrong_booking";
  }

  const issueBase = { transactionId, bookingId: booking.id, amountPaid: transaction.monto };

  if (input.requireReal && !transaction.esReal) {
    await raiseIssue(input, { ...issueBase, reason: "not_real_transaction" });
    return "not_real";
  }

  const expected = toCents(booking.total);
  const apiPaid = Math.round(transaction.monto * 100);
  const redirectPaid = Math.round(Number(redirect.monto) * 100);
  if (apiPaid !== expected || redirectPaid !== expected) {
    await raiseIssue(input, { ...issueBase, reason: "amount_or_approval_mismatch" });
    return "amount_mismatch";
  }

  // Misma tabla que el webhook: si el webhook ya la procesó (o la procesa ahora), no se repite.
  const claim = await input.store.claim(transactionId);
  if (claim === "duplicate") return "duplicate";

  try {
    const paymentReference = transaction.codigoAutorizacion || transactionId;
    const confirmation = await input.store.confirmBooking(booking.id, paymentReference);

    if (confirmation === "conflict") {
      await raiseIssue(input, {
        ...issueBase,
        reason: booking.status === "cancelled" ? "booking_cancelled" : "dates_conflict",
      });
      return "conflict";
    }

    if (confirmation === "confirmed") {
      let results: Array<{ kind: EmailKind; error: string | null }>;
      try {
        results = await input.sendEmails({ ...booking, status: "confirmed" });
      } catch (error) {
        const message = error instanceof Error ? error.message : "email_failed";
        results = [
          { kind: "guest_confirmation", error: message },
          { kind: "host_alert", error: message },
        ];
      }
      for (const result of results) {
        if (result.error) await input.store.recordEmailFailure(booking.id, result.kind, result.error);
      }
      return "confirmed";
    }

    return "already_confirmed";
  } catch (error) {
    await input.store.release(transactionId);
    throw error;
  }
}