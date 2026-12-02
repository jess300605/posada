"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import "./booking.css";

type Status = {
  status: "pending" | "confirmed" | "cancelled" | "expired";
  roomName: string | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: string | number;
  currency: string;
};

type Phase = "polling" | "timeout" | "notfound";

export function ConfirmationStatus() {
  const params = useSearchParams();
  const token = params.get("token");
  // Wompi agrega estos parámetros (firmados con hash) a la dirección de retorno.
  const identificadorEnlaceComercio = params.get("identificadorEnlaceComercio");
  const idTransaccion = params.get("idTransaccion");
  const idEnlace = params.get("idEnlace");
  const monto = params.get("monto");
  const hash = params.get("hash");
  const [data, setData] = useState<Status | null>(null);
  const [phase, setPhase] = useState<Phase>("polling");

  useEffect(() => {
    if (!token) {
      setPhase("notfound");
      return;
    }
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let tries = 0;
    // Respaldo del webhook: se le pide al servidor que verifique el pago directamente con Wompi.
    let verifying = Boolean(identificadorEnlaceComercio && idTransaccion && idEnlace && monto && hash);

    async function verify() {
      try {
        const response = await fetch(`/api/bookings/${token}/verify`, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ identificadorEnlaceComercio, idTransaccion, idEnlace, monto, hash }),
          cache: "no-store",
        });
        const result = (await response.json()) as { outcome?: string };
        // Solo se reintenta si Wompi aún no da el pago por aprobado.
        if (result.outcome !== "not_approved") verifying = false;
      } catch {
        /* se reintenta en el siguiente ciclo */
      }
    }

    async function tick() {
      if (stopped) return;
      tries += 1;
      if (verifying) {
        await verify();
        if (tries >= 5) verifying = false;
      }
      try {
        const response = await fetch(`/api/bookings/${token}/status`, { cache: "no-store" });
        if (response.status === 404) return setPhase("notfound");
        const next = (await response.json()) as Status;
        setData(next);
        if (next.status !== "pending") return; // estado final: dejar de consultar
      } catch {
        /* reintenta */
      }
      if (tries >= 40) return setPhase("timeout"); // ~2 minutos
      timer = setTimeout(tick, 3000);
    }
    tick();
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
    };
  }, [token, identificadorEnlaceComercio, idTransaccion, idEnlace, monto, hash]);

  if (phase === "notfound") {
    return (
      <div className="bk-card bk-status">
        <div className="icon">🔎</div>
        <h2>No encontramos esta reserva</h2>
        <p>Revisa el enlace de tu correo o escríbenos por WhatsApp.</p>
        <Link className="bk-link" href="/">Volver al inicio</Link>
      </div>
    );
  }

  if (data?.status === "confirmed") {
    return (
      <div className="bk-card bk-status">
        <div className="icon">✅</div>
        <h2>¡Reserva confirmada!</h2>
        <p><strong>{data.roomName}</strong><br />
          {data.checkIn} → {data.checkOut} · {data.guests} {data.guests === 1 ? "huésped" : "huéspedes"}<br />
          Total pagado: <strong>${Number(data.total).toFixed(2)} {data.currency}</strong></p>
        <p className="bk-note">Te enviamos la confirmación por correo. El código de acceso y las instrucciones de llegada llegan 24 a 48 horas antes de tu estadía.</p>
        <Link className="bk-link" href="/">Volver al inicio</Link>
      </div>
    );
  }

  if (data?.status === "cancelled" || data?.status === "expired") {
    return (
      <div className="bk-card bk-status">
        <div className="icon">⚠️</div>
        <h2>No pudimos confirmar tu pago</h2>
        <p>Si ya se te cobró, escríbenos por WhatsApp con tu correo y lo resolvemos de inmediato. Si no, puedes intentarlo de nuevo.</p>
        <Link className="bk-link" href="/reservar">Intentar de nuevo</Link>
      </div>
    );
  }

  if (phase === "timeout") {
    return (
      <div className="bk-card bk-status">
        <div className="icon">⏳</div>
        <h2>Estamos confirmando tu pago</h2>
        <p>Está tardando un poco más de lo normal. Te enviaremos un correo en unos minutos. Si no lo recibes, escríbenos por WhatsApp.</p>
        <Link className="bk-link" href="/">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="bk-card bk-status" aria-live="polite">
      <div className="bk-spinner" />
      <h2>Procesando tu pago…</h2>
      <p>No cierres esta página.</p>
    </div>
  );
}