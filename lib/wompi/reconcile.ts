import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { toCents } from "../pricing";
import { WOMPI_API_URL } from "./client";
import type { EmailKind, PaymentIssue, StoredBooking, WompiWebhookStore } from "./webhook";

/**
 * Conciliación: una tarea periódica le pregunta a Wompi, por cada reserva
 * "pending" con enlace de pago, si ese enlace tiene un pago aprobado
 * (GET /EnlacePago/{id}). Cubre al huésped que paga y cierra la pestaña,
 * aunque el webhook nunca llegue. Usa las mismas reglas de siempre:
 * monto exacto, pago real (salvo WOMPI_ALLOW_TEST) y una sola vez por transacción.
 */

export type LinkTransaction = {
  idTransaccion: string;
  esAprobada: boolean;
  esReal: boolean;
  monto: number;
  codigoAutorizacion: string | null;
};

export async function getLinkTransactions(
  accessToken: string,
  linkId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<LinkTransaction[]> {
  const response = await fetchImpl(`${WOMPI_API_URL}/EnlacePago/${encodeURIComponent(linkId)}`, {
    method: "GET",
    headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`wompi_link_read_${response.status}`);

  const payload = (await response.json()) as { transaccionCompra?: unknown; transacciones?: unknown };
  const raw: unknown[] = [
    ...(Array.isArray(payload.transacciones) ? payload.transacciones : []),
    ...(payload.transaccionCompra ? [payload.transaccionCompra] : []),
  ];

  const seen = new Set<string>();
  const result: LinkTransaction[] = [];
  for (const item of raw) {
    const t = item as Record<string, unknown>;
    if (typeof t.idTransaccion !== "string" || typeof t.esAprobada !== "boolean" || typeof t.monto !== "number") continue;
    if (seen.has(t.idTransaccion)) continue;
    seen.add(t.idTransaccion);
    result.push({
      idTransaccion: t.idTransaccion,
      esAprobada: t.esAprobada,
      esReal: t.esReal === true,
      monto: t.monto,
      codigoAutorizacion: typeof t.codigoAutorizacion === "string" ? t.codigoAutorizacion : null,
    });
  }
  return result;
}

export type ReconcileDeps = {
  db: SupabaseClient;
  store: WompiWebhookStore;
  /** true en producción: rechaza transacciones de prueba. */
  requireReal: boolean;
  getToken: () => Promise<string>;
  readLink?: (token: string, linkId: string) => Promise<LinkTransaction[]>;
  sendEmails: (booking: StoredBooking) => Promise<Array<{ kind: EmailKind; error: string | null }>>;
  notifyIssue?: (issue: PaymentIssue) => Promise<void>;
  /** Solo se revisan reservas creadas dentro de esta ventana. */
  windowHours: number;
  /** Si es true no confirma nada: solo informa qué haría. */
  dryRun: boolean;
  batch?: number;
};

export type ReconcileSummary = { checked: number; items: Array<{ booking: string; outcome: string }> };

async function raiseIssue(deps: ReconcileDeps, issue: PaymentIssue) {
  try {
    await deps.store.recordPaymentIssue(issue);
  } catch (error) {
    console.error("reconcile_issue_record_failed", error instanceof Error ? error.message : "unknown");
  }
  try {
    await deps.notifyIssue?.(issue);
  } catch (error) {
    console.error("reconcile_issue_notify_failed", error instanceof Error ? error.message : "unknown");
  }
}

async function reconcileOne(deps: ReconcileDeps, token: string, bookingId: string, linkId: string): Promise<string> {
  const read = deps.readLink ?? getLinkTransactions;
  let transactions: LinkTransaction[];
  try {
    transactions = await read(token, linkId);
  } catch (error) {
    return `error:${error instanceof Error ? error.message : "link_read_failed"}`;
  }

  const approved = transactions.filter((t) => t.esAprobada);
  if (approved.length === 0) return "no_payment_yet";

  const booking = await deps.store.getBooking(bookingId);
  if (!booking) return "booking_missing";
  if (booking.status === "confirmed") return "already_confirmed";

  const expected = toCents(booking.total);
  const tx = approved.find((t) => Math.round(t.monto * 100) === expected) ?? approved[0];

  if (deps.dryRun) {
    if (deps.requireReal && !tx.esReal) return "would_reject:not_real_transaction";
    if (Math.round(tx.monto * 100) !== expected) return "would_reject:amount_mismatch";
    return "would_confirm";
  }

  // Una transacción solo puede confirmar una vez (comparte la tabla con el webhook y el retorno).
  const claim = await deps.store.claim(tx.idTransaccion);
  if (claim === "duplicate") return "already_processing";

  try {
    const base = { transactionId: tx.idTransaccion, bookingId: booking.id, amountPaid: tx.monto };

    if (deps.requireReal && !tx.esReal) {
      await raiseIssue(deps, { ...base, reason: "not_real_transaction" });
      return "not_real_transaction";
    }
    if (Math.round(tx.monto * 100) !== expected) {
      await raiseIssue(deps, { ...base, reason: "amount_or_approval_mismatch" });
      return "amount_mismatch";
    }

    const confirmation = await deps.store.confirmBooking(booking.id, tx.codigoAutorizacion || tx.idTransaccion);
    if (confirmation === "conflict") {
      await raiseIssue(deps, { ...base, reason: "dates_conflict" });
      return "dates_conflict";
    }

    if (confirmation === "confirmed") {
      let results: Array<{ kind: EmailKind; error: string | null }>;
      try {
        results = await deps.sendEmails({ ...booking, status: "confirmed" });
      } catch (error) {
        const message = error instanceof Error ? error.message : "email_failed";
        results = [
          { kind: "guest_confirmation", error: message },
          { kind: "host_alert", error: message },
        ];
      }
      for (const result of results) {
        if (result.error) await deps.store.recordEmailFailure(booking.id, result.kind, result.error);
      }
      return "confirmed";
    }
    return "already_confirmed";
  } catch (error) {
    await deps.store.release(tx.idTransaccion); // se reintenta en la próxima ronda
    return `error:${error instanceof Error ? error.message : "reconcile_failed"}`;
  }
}

export async function reconcilePending(deps: ReconcileDeps): Promise<ReconcileSummary> {
  const since = new Date(Date.now() - deps.windowHours * 3_600_000).toISOString();
  const { data, error } = await deps.db
    .from("bookings")
    .select("id,wompi_link_id")
    .eq("status", "pending")
    .not("wompi_link_id", "is", null)
    .gte("created_at", since)
    .order("created_at", { ascending: true })
    .limit(deps.batch ?? 10);
  if (error) throw new Error(`reconcile_query_failed:${error.code}`);

  const rows = data ?? [];
  if (rows.length === 0) return { checked: 0, items: [] };

  const token = await deps.getToken();
  const items: ReconcileSummary["items"] = [];
  for (const row of rows) {
    items.push({
      booking: String(row.id).slice(0, 8),
      outcome: await reconcileOne(deps, token, String(row.id), String(row.wompi_link_id)),
    });
  }
  return { checked: rows.length, items };
}
