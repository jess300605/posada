import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "../env";
import { markEmailSent } from "../wompi/store";
import type { EmailKind, PaymentIssue, StoredBooking } from "../wompi/webhook";
import { escapeHtml, renderBookingConfirmationEmail } from "./booking-confirmation";

/** Envía un correo con Resend. Devuelve null si salió bien, o el texto del error. */
export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<string | null> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env("RESEND_API_KEY")}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: env("EMAIL_FROM"),
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return `resend_${response.status}`;
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : "resend_failed";
  }
}

function money(value: string | number, currency: string) {
  return `${currency} ${Number(value).toFixed(2)}`;
}

export function createBookingEmailSender(db: SupabaseClient) {
  return async (booking: StoredBooking): Promise<Array<{ kind: EmailKind; error: string | null }>> => {
    const site = env("SITE_URL").replace(/\/$/, "");
    const link = `${site}/reserva/confirmacion?token=${booking.publicToken}`;
    const confirmation = renderBookingConfirmationEmail(booking, link);

    const guestError = await sendEmail({
      to: booking.guestEmail,
      subject: "Tu reserva en Posada El Hojuiste está confirmada",
      html: confirmation.html,
      text: confirmation.text,
    });

    const summary = `
      <p><strong>${escapeHtml(booking.roomName)}</strong><br>
      Llegada: ${escapeHtml(booking.checkIn)}<br>
      Salida: ${escapeHtml(booking.checkOut)}<br>
      Total pagado: ${escapeHtml(money(booking.total, booking.currency))}</p>`;

    const hostError = await sendEmail({
      to: env("HOST_EMAIL"),
      subject: `Nueva reserva: ${booking.roomName} (${booking.checkIn})`,
      html: `<h2>Nueva reserva confirmada</h2>${summary}
        <p>Huésped: ${escapeHtml(booking.guestName)} (${escapeHtml(booking.guestEmail)})</p>`,
    });

    if (!guestError) await markEmailSent(db, booking.id, "guest_confirmation");
    if (!hostError) await markEmailSent(db, booking.id, "host_alert");
    return [
      { kind: "guest_confirmation", error: guestError },
      { kind: "host_alert", error: hostError },
    ];
  };
}

export async function notifyHostOfIssue(issue: PaymentIssue): Promise<void> {
  const error = await sendEmail({
    to: env("HOST_EMAIL"),
    subject: "⚠ Pago recibido que requiere revisión",
    html: `<h2>Pago con problema</h2>
      <p>Motivo: <strong>${escapeHtml(issue.reason)}</strong><br>
      Transacción de Wompi: ${escapeHtml(issue.transactionId)}<br>
      Reserva: ${escapeHtml(issue.bookingId ?? "no encontrada")}<br>
      Monto: ${escapeHtml(String(issue.amountPaid))}</p>
      <p>Revisa la tabla <code>payment_issues</code> y, si corresponde, reembolsa desde el panel de Wompi.</p>`,
  });
  if (error) throw new Error(error);
}
