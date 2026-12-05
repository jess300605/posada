import { CONTACT_EMAIL, CONTACT_PHONE, MAPS_URL, WHATSAPP_URL } from "../contact";
import type { StoredBooking } from "../wompi/webhook";

const COLORS = {
  background: "#f7f5ee",
  card: "#fffefa",
  primary: "#294735",
  primaryForeground: "#faf8f0",
  foreground: "#27352b",
  muted: "#77786d",
  border: "#e5e1d5",
  accent: "#c38a45",
};

const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "Arial,Helvetica,sans-serif";

const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const POLICY_HIGHLIGHTS = [
  {
    title: "Llegada y salida",
    text: "Indícanos tu hora estimada de llegada. Si llegarás más tarde, avísanos con anticipación.",
  },
  {
    title: "Huéspedes",
    text: "Respeta la capacidad máxima de la habitación. Si viajan más personas, consúltanos antes de llegar.",
  },
  {
    title: "Cancelaciones",
    text: "Las condiciones de cancelación se muestran antes de confirmar tu reserva.",
  },
  {
    title: "Convivencia",
    text: "Respeta el descanso de los demás huéspedes, sobre todo de noche.",
  },
];

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return `${day} de ${MONTHS[month - 1]} de ${year}`;
}

function countNights(checkIn: string, checkOut: string) {
  const milliseconds = Date.parse(checkOut) - Date.parse(checkIn);
  return Math.max(1, Math.round(milliseconds / 86_400_000));
}

function formatTotal(total: string | number, currency: string) {
  return `${currency} ${Number(total).toFixed(2)}`;
}

/**
 * Logo (símbolo en color crema) para la franja verde del correo. La imagen vive en
 * public/images y se sirve desde el mismo dominio de las direcciones del correo
 * (SITE_URL). Si la dirección no es válida, el correo se envía sin logo.
 * No renombres el archivo: los correos ya enviados dejarían de mostrarlo.
 */
function logoImage(baseUrl: string) {
  try {
    const src = `${new URL(baseUrl).origin}/images/logo-simbolo-claro.png`;
    return `<img src="${escapeHtml(src)}" alt="Posada El Hojuiste" width="48" height="64" style="display:block;border:0;margin:0;width:48px;height:64px;font-family:${SANS};font-size:14px;color:${COLORS.primaryForeground};">`;
  } catch {
    return "";
  }
}

function summaryRow(label: string, value: string) {
  return `<tr>
    <td style="padding:12px 0;border-bottom:1px solid ${COLORS.border};font-family:${SANS};font-size:14px;color:${COLORS.muted};">${escapeHtml(label)}</td>
    <td align="right" style="padding:12px 0;border-bottom:1px solid ${COLORS.border};font-family:${SANS};font-size:14px;font-weight:bold;color:${COLORS.foreground};">${escapeHtml(value)}</td>
  </tr>`;
}

function actionButton(label: string, href: string, variant: "primary" | "outline") {
  const isPrimary = variant === "primary";
  const background = isPrimary ? COLORS.primary : COLORS.card;
  const color = isPrimary ? COLORS.primaryForeground : COLORS.primary;
  return `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 18px;border:1px solid ${COLORS.primary};border-radius:8px;background:${background};color:${color};font-family:${SANS};font-size:14px;font-weight:bold;text-decoration:none;">${escapeHtml(label)}</a>`;
}

function policyItem(title: string, text: string) {
  return `<tr>
    <td style="padding:0 0 14px;font-family:${SANS};font-size:14px;line-height:1.6;color:${COLORS.foreground};">
      <strong>${escapeHtml(title)}.</strong> ${escapeHtml(text)}
    </td>
  </tr>`;
}

export function renderBookingConfirmationEmail(booking: StoredBooking, reservationUrl: string) {
  const checkIn = formatDate(booking.checkIn);
  const checkOut = formatDate(booking.checkOut);
  const nights = countNights(booking.checkIn, booking.checkOut);
  const total = formatTotal(booking.total, booking.currency);
  const guestName = escapeHtml(booking.guestName);

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Tu reserva en Posada El Hojuiste está confirmada</title>
</head>
<body style="margin:0;padding:0;background:${COLORS.background};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Tu reserva en ${escapeHtml(booking.roomName)} está confirmada. Aquí tienes el resumen y cómo llegar.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.background};">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${COLORS.card};border:1px solid ${COLORS.border};border-radius:12px;">
          <tr>
            <td style="padding:28px 32px;background:${COLORS.primary};border-radius:12px 12px 0 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td valign="middle" align="left">
                    <p style="margin:0 0 6px;font-family:${SANS};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${COLORS.accent};">Confirmación de reserva</p>
                    <p style="margin:0;font-family:${SERIF};font-size:22px;color:${COLORS.primaryForeground};">Posada El Hojuiste</p>
                  </td>
                  <td valign="middle" align="right" width="48" style="width:48px;padding-left:16px;">
                    ${logoImage(reservationUrl)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 12px;font-family:${SERIF};font-size:26px;line-height:1.25;color:${COLORS.foreground};">¡Gracias por reservar, ${guestName}!</h1>
              <p style="margin:0 0 24px;font-family:${SANS};font-size:15px;line-height:1.6;color:${COLORS.muted};">Tu estadía está confirmada. Este es el resumen de tu reserva.</p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
                ${summaryRow("Habitación", booking.roomName)}
                ${summaryRow("Llegada", checkIn)}
                ${summaryRow("Salida", checkOut)}
                ${summaryRow("Noches", String(nights))}
                ${summaryRow("Total pagado", total)}
              </table>

              <p style="margin:0 0 8px;">
                ${actionButton("Ver mi reserva", reservationUrl, "primary")}
                ${actionButton("Cómo llegar", MAPS_URL, "outline")}
                ${actionButton("Escribir por WhatsApp", WHATSAPP_URL, "outline")}
              </p>

              <h2 style="margin:32px 0 8px;font-family:${SERIF};font-size:18px;color:${COLORS.foreground};">Antes de tu llegada</h2>
              <p style="margin:0 0 28px;font-family:${SANS};font-size:14px;line-height:1.6;color:${COLORS.foreground};">Te enviaremos las instrucciones de llegada y el código de acceso entre 24 y 48 horas antes de tu estadía.</p>

              <h2 style="margin:0 0 12px;font-family:${SERIF};font-size:18px;color:${COLORS.foreground};">Políticas básicas</h2>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 8px;">
                ${POLICY_HIGHLIGHTS.map(policy => policyItem(policy.title, policy.text)).join("")}
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;border-top:1px solid ${COLORS.border};">
              <p style="margin:0;font-family:${SANS};font-size:13px;line-height:1.6;color:${COLORS.muted};">¿Necesitas ayuda? Escríbenos al ${escapeHtml(CONTACT_PHONE)} o a <a href="mailto:${escapeHtml(CONTACT_EMAIL)}" style="color:${COLORS.primary};">${escapeHtml(CONTACT_EMAIL)}</a>.</p>
              <p style="margin:8px 0 0;font-family:${SANS};font-size:12px;color:${COLORS.muted};">Suchitoto, El Salvador</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `¡Gracias por reservar, ${booking.guestName}!`,
    "Tu estadía está confirmada. Este es el resumen de tu reserva.",
    "",
    `Habitación: ${booking.roomName}`,
    `Llegada: ${checkIn}`,
    `Salida: ${checkOut}`,
    `Noches: ${nights}`,
    `Total pagado: ${total}`,
    "",
    `Ver mi reserva: ${reservationUrl}`,
    `Cómo llegar: ${MAPS_URL}`,
    `Escribir por WhatsApp: ${WHATSAPP_URL}`,
    "",
    "Antes de tu llegada",
    "Te enviaremos las instrucciones de llegada y el código de acceso entre 24 y 48 horas antes de tu estadía.",
    "",
    "Políticas básicas",
    ...POLICY_HIGHLIGHTS.map(policy => `- ${policy.title}. ${policy.text}`),
    "",
    `¿Necesitas ayuda? Escríbenos al ${CONTACT_PHONE} o a ${CONTACT_EMAIL}.`,
    "Suchitoto, El Salvador",
  ].join("\n");

  return { html, text };
}

/** WhatsApp del huésped. Los números salvadoreños de 8 dígitos llevan el prefijo 503. */
function guestWhatsAppUrl(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return null;
  const international = digits.length === 8 ? `503${digits}` : digits;
  return `https://wa.me/${international}`;
}

export function renderHostBookingEmail(booking: StoredBooking, adminUrl: string) {
  const checkIn = formatDate(booking.checkIn);
  const checkOut = formatDate(booking.checkOut);
  const nights = countNights(booking.checkIn, booking.checkOut);
  const total = formatTotal(booking.total, booking.currency);
  const whatsappUrl = booking.guestPhone ? guestWhatsAppUrl(booking.guestPhone) : null;

  const guestTable = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
                ${summaryRow("Huésped", booking.guestName)}
                ${summaryRow("Correo", booking.guestEmail)}
                ${booking.guestPhone ? summaryRow("Teléfono", booking.guestPhone) : ""}
              </table>`;

  const actions = [
    actionButton("Abrir panel de reservas", adminUrl, "primary"),
    whatsappUrl ? actionButton("Escribir al huésped por WhatsApp", whatsappUrl, "outline") : "",
  ].join("");

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Nueva reserva: ${escapeHtml(booking.roomName)}</title>
</head>
<body style="margin:0;padding:0;background:${COLORS.background};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.background};">
    <tr>
      <td align="center" style="padding:24px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:${COLORS.card};border:1px solid ${COLORS.border};border-radius:12px;">
          <tr>
            <td style="padding:28px 32px;background:${COLORS.primary};border-radius:12px 12px 0 0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td valign="middle" align="left">
                    <p style="margin:0 0 6px;font-family:${SANS};font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${COLORS.accent};">Reserva confirmada</p>
                    <p style="margin:0;font-family:${SERIF};font-size:22px;color:${COLORS.primaryForeground};">Panel de la posada</p>
                  </td>
                  <td valign="middle" align="right" width="48" style="width:48px;padding-left:16px;">
                    ${logoImage(adminUrl)}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 12px;font-family:${SERIF};font-size:26px;line-height:1.25;color:${COLORS.foreground};">Nueva reserva en ${escapeHtml(booking.roomName)}</h1>
              <p style="margin:0 0 24px;font-family:${SANS};font-size:15px;line-height:1.6;color:${COLORS.muted};">El pago fue aprobado y las fechas quedaron bloqueadas en el calendario.</p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 28px;">
                ${summaryRow("Llegada", checkIn)}
                ${summaryRow("Salida", checkOut)}
                ${summaryRow("Noches", String(nights))}
                ${summaryRow("Total pagado", total)}
              </table>

              <h2 style="margin:0 0 12px;font-family:${SERIF};font-size:18px;color:${COLORS.foreground};">Datos del huésped</h2>
              ${guestTable}

              <p style="margin:0;">${actions}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `Nueva reserva en ${booking.roomName}`,
    "El pago fue aprobado y las fechas quedaron bloqueadas en el calendario.",
    "",
    `Llegada: ${checkIn}`,
    `Salida: ${checkOut}`,
    `Noches: ${nights}`,
    `Total pagado: ${total}`,
    "",
    "Datos del huésped",
    `Huésped: ${booking.guestName}`,
    `Correo: ${booking.guestEmail}`,
    ...(booking.guestPhone ? [`Teléfono: ${booking.guestPhone}`] : []),
    "",
    `Panel de reservas: ${adminUrl}`,
    ...(whatsappUrl ? [`WhatsApp del huésped: ${whatsappUrl}`] : []),
  ].join("\n");

  return { html, text };
}