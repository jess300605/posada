import { toCents } from "../pricing";
import type { PurchaseTransaction } from "./client";
import type { EmailKind, PaymentIssue, StoredBooking, WompiWebhookStore } from "./webhook";

/**
 * Respaldo del webhook: al volver el huésped de Wompi, el servidor le pregunta
 * directamente a Wompi si la transacción fue aprobada y la confirma con las
 * mismas reglas que el webhook (monto exacto, real/prueba, fechas libres).
 *
 * Seguridad: la transacción debe pertenecer a ESTA reserva. Wompi la devuelve
 * con el identificador del enlace (que es el id de la reserva). Si no coincide
 * o no viene, no se confirma nada.
 */

export type VerifyOutcome =
  | "confirmed"
  | "already_confirmed"
  | "not_approved"
  | "not_bound"
  | "wrong_booking"
  | "not_real"
  | "amount_mismatch"
  | "conflict"
  | "duplicate";

export type VerifyDependencies = {
  booking: StoredBooking;
  transactionId: string;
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
  const { booking, transactionId } = input;

  // Ya confirmada (por el webhook o por una llamada anterior): no se consulta a Wompi.
  if (booking.status === "confirmed") return "already_confirmed";

  const transaction = await input.fetchTransaction(transactionId);

  // Puede que Wompi aún la esté procesando: no es un error, se reintenta desde la página.
  if (!transaction.esAprobada) return "not_approved";

  // La transacción debe ser de esta reserva y de ninguna otra.
  if (!transaction.identificadorEnlaceComercio) return "not_bound";
  if (transaction.identificadorEnlaceComercio !== booking.id) {
    console.error("wompi_verify_wrong_booking", transactionId);
    return "wrong_booking";
  }

  const issueBase = { transactionId, bookingId: booking.id, amountPaid: transaction.monto };

  if (input.requireReal && !transaction.esReal) {
    await raiseIssue(input, { ...issueBase, reason: "not_real_transaction" });
    return "not_real";
  }

  if (Math.round(transaction.monto * 100) !== toCents(booking.total)) {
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