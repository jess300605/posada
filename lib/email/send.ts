import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "../env";
import { markEmailSent } from "../wompi/store";
import type { EmailKind, PaymentIssue, StoredBooking } from "../wompi/webhook";

const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Envía un correo con Resend. Devuelve null si salió bien, o el texto del error. */
export async function sendEmail(input: { to: string; subject: string; html: string }): Promise<string | null> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${env("RESEND_API_KEY")}`, "content-type": "application/json" },
      body: JSON.stringify({ from: env("EMAIL_FROM"), to: [input.to], subject: input.subject, html: input.html }),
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
    const summary = `
      <p><strong>${esc(booking.roomName)}</strong><br>
      Llegada: ${esc(booking.checkIn)}<br>
      Salida: ${esc(booking.checkOut)}<br>
      Total pagado: ${esc(money(booking.total, booking.currency))}</p>`;

    const guestError = await sendEmail({
      to: booking.guestEmail,
      subject: "Tu reserva en Posada El Hojuiste está confirmada",
      html: `<h2>¡Gracias por reservar, ${esc(booking.guestName)}!</h2>${summary}
        <p>Puedes ver los detalles aquí: <a href="${esc(link)}">${esc(link)}</a></p>
        <p>Te enviaremos las instrucciones de llegada y el código de acceso 24 a 48 horas antes de tu estadía.</p>`,
    });

    const hostError = await sendEmail({
      to: env("HOST_EMAIL"),
      subject: `Nueva reserva: ${booking.roomName} (${booking.checkIn})`,
      html: `<h2>Nueva reserva confirmada</h2>${summary}
        <p>Huésped: ${esc(booking.guestName)} (${esc(booking.guestEmail)})</p>`,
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
      <p>Motivo: <strong>${esc(issue.reason)}</strong><br>
      Transacción de Wompi: ${esc(issue.transactionId)}<br>
      Reserva: ${esc(issue.bookingId ?? "no encontrada")}<br>
      Monto: ${esc(String(issue.amountPaid))}</p>
      <p>Revisa la tabla <code>payment_issues</code> y, si corresponde, reembolsa desde el panel de Wompi.</p>`,
  });
  if (error) throw new Error(error);
}
