"use client";

import { useActionState } from "react";
import { updateRoom } from "@/app/admin/habitaciones/actions";
import type { RoomRecord } from "@/lib/rooms";
import type { AdminActionResult } from "@/lib/admin";

export function RoomsManager({ rooms }: { rooms: RoomRecord[] }) {
  return (
    <div className="adm-room-list">
      {rooms.map((room) => (
        <RoomEditor key={room.id} room={room} />
      ))}
    </div>
  );
}

function RoomEditor({ room }: { room: RoomRecord }) {
  const [result, formAction, pending] = useActionState<AdminActionResult | null, FormData>(updateRoom, null);
  const headingId = `room-${room.id}`;

  return (
    <form action={formAction} className="adm-room-form" aria-labelledby={headingId}>
      <input type="hidden" name="id" value={room.id} />
      <header className="adm-room-head">
        <h2 id={headingId}>{room.name}</h2>
        <label className="adm-toggle">
          <input type="checkbox" name="active" defaultChecked={room.active} />
          Visible en el sitio y disponible para reservar
        </label>
      </header>

      <div className="adm-room-grid">
        <label className="adm-field">
          Nombre
          <input name="name" defaultValue={room.name} maxLength={80} required />
        </label>
        <label className="adm-field">
          Capacidad máxima (huéspedes)
          <input name="capacity" type="number" min={1} max={10} step={1} defaultValue={room.capacity} required />
        </label>
        <label className="adm-field">
          Tarifa 1 persona (USD por noche)
          <input name="singleGuestRate" type="number" min={0.01} step="0.01" defaultValue={room.singleGuestRate} required />
        </label>
        <label className="adm-field">
          Tarifa 2 personas (USD por noche)
          <input name="baseRate" type="number" min={0.01} step="0.01" defaultValue={room.baseRate} required />
        </label>
        <label className="adm-field">
          Limpieza (USD)
          <input name="cleaningFee" type="number" min={0} step="0.01" defaultValue={room.cleaningFee} required />
        </label>
        <label className="adm-field">
          Noches mínimas
          <input name="minNights" type="number" min={1} max={30} step={1} defaultValue={room.minNights} required />
        </label>
        <label className="adm-field adm-span-full">
          Camas
          <input name="beds" maxLength={200} defaultValue={room.beds} placeholder="Ej. 1 cama grande y 1 cama individual" />
        </label>
      </div>

      {result && (
        <p className={`adm-msg ${result.ok ? "info" : "err"}`} role="status">
          {result.message}
        </p>
      )}

      <button className="adm-submit adm-save" type="submit" disabled={pending}>
        {pending ? "Guardando…" : "Guardar cambios"}
      </button>
    </form>
  );
}
