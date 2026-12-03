import type { AdminBooking } from "@/lib/admin";

const shortDate = new Intl.DateTimeFormat("es-SV", { day: "numeric", month: "short", year: "numeric" });
const stamp = new Intl.DateTimeFormat("es-SV", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/El_Salvador",
});

const formatStayDate = (value: string) => shortDate.format(new Date(`${value}T12:00:00`));
const formatArrivalTime = (value: string | null) => (value ? value.slice(0, 5) : "—");
const formatMoney = (value: string) => `$${Number(value).toFixed(2)}`;
const nightsBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

const STATUS_LABEL: Record<AdminBooking["status"], string> = {
  pending: "Pago pendiente",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
};

function statusOf(booking: AdminBooking, now: number) {
  if (booking.status === "pending" && booking.pendingUntil && Date.parse(booking.pendingUntil) < now) {
    return { key: "expired", label: "Vencida" };
  }
  return { key: booking.status, label: STATUS_LABEL[booking.status] };
}

export function BookingsTable({ bookings }: { bookings: AdminBooking[] }) {
  const now = Date.now();
  const statuses = bookings.map((booking) => statusOf(booking, now));
  const confirmed = statuses.filter((s) => s.key === "confirmed").length;
  const pending = statuses.filter((s) => s.key === "pending").length;

  return (
    <section className="adm-card-wide" aria-labelledby="adm-list-heading">
      <div className="adm-list-head">
        <h2 id="adm-list-heading">Lista de reservas</h2>
        <p className="adm-summary">
          {bookings.length} {bookings.length === 1 ? "reserva" : "reservas"} · {confirmed} confirmadas · {pending} pendientes de pago
        </p>
      </div>
      <div className="adm-table-wrap" role="region" aria-label="Tabla de reservas" tabIndex={0}>
        <table className="adm-table">
          <caption className="sr-only">Reservas ordenadas por fecha de llegada</caption>
          <thead>
            <tr>
              <th scope="col">Llegada</th>
              <th scope="col">Salida</th>
              <th scope="col" className="num">Noches</th>
              <th scope="col">Habitación</th>
              <th scope="col">Huésped</th>
              <th scope="col">Contacto</th>
              <th scope="col">Hora de llegada</th>
              <th scope="col" className="num">Personas</th>
              <th scope="col" className="num">Total</th>
              <th scope="col">Estado</th>
              <th scope="col">Solicitada</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 && (
              <tr>
                <td colSpan={11} className="adm-empty">Aún no hay reservas.</td>
              </tr>
            )}
            {bookings.map((booking, index) => {
              const status = statuses[index];
              return (
                <tr key={booking.id}>
                  <td>{formatStayDate(booking.checkIn)}</td>
                  <td>{formatStayDate(booking.checkOut)}</td>
                  <td className="num">{nightsBetween(booking.checkIn, booking.checkOut)}</td>
                  <td>{booking.roomName}</td>
                  <td>
                    <strong>{booking.guestName}</strong>
                    {booking.notes && <p className="adm-muted">{booking.notes}</p>}
                  </td>
                  <td>
                    <a href={`mailto:${booking.guestEmail}`}>{booking.guestEmail}</a>
                    {booking.guestPhone && <p className="adm-muted">{booking.guestPhone}</p>}
                  </td>
                  <td>{formatArrivalTime(booking.arrivalTime)}</td>
                  <td className="num">{booking.guests}</td>
                  <td className="num">{formatMoney(booking.total)}</td>
                  <td>
                    <span className={`adm-badge ${status.key}`}>{status.label}</span>
                  </td>
                  <td>{stamp.format(new Date(booking.createdAt))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
