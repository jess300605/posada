import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseWompiStore } from "@/lib/wompi/store";
import { getPurchaseTransaction, getWompiAccessToken } from "@/lib/wompi/client";
import { verifyAndConfirmBooking, type RedirectParams } from "@/lib/wompi/verify";
import { createBookingEmailSender, notifyHostOfIssue } from "@/lib/email/send";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TRANSACTION_ID = /^[0-9A-Za-z-]{8,64}$/;
const LINK_ID = /^\d{1,15}$/;
const AMOUNT = /^\d{1,9}(\.\d{1,4})?$/;
const HASH = /^[0-9a-fA-F]{64}$/;
const NO_STORE = { "cache-control": "no-store" };

function readRedirect(body: Record<string, unknown>): RedirectParams | null {
  const { identificadorEnlaceComercio, idTransaccion, idEnlace, monto, hash } = body;
  if (
    typeof identificadorEnlaceComercio !== "string" || !UUID.test(identificadorEnlaceComercio) ||
    typeof idTransaccion !== "string" || !TRANSACTION_ID.test(idTransaccion) ||
    typeof idEnlace !== "string" || !LINK_ID.test(idEnlace) ||
    typeof monto !== "string" || !AMOUNT.test(monto) ||
    typeof hash !== "string" || !HASH.test(hash)
  ) {
    return null;
  }
  return { identificadorEnlaceComercio, idTransaccion, idEnlace, monto, hash };
}

/**
 * POST /api/bookings/[token]/verify
 * Cuerpo: los parámetros de la dirección de retorno de Wompi
 * (identificadorEnlaceComercio, idTransaccion, idEnlace, monto, hash).
 * Respaldo del webhook. El token es el public_token de la reserva.
 */
export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!UUID.test(token)) return NextResponse.json({ error: "not_found" }, { status: 404 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const redirect = readRedirect(body ?? {});
  if (!redirect) return NextResponse.json({ error: "invalid_params" }, { status: 400 });

  const db = supabaseAdmin();
  const { data } = await db.from("bookings").select("id").eq("public_token", token).maybeSingle();
  if (!data) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const store = createSupabaseWompiStore(db);
  const booking = await store.getBooking(data.id);
  if (!booking) return NextResponse.json({ error: "not_found" }, { status: 404 });

  try {
    const credentials = { clientId: env("WOMPI_CLIENT_ID"), clientSecret: env("WOMPI_CLIENT_SECRET") };
    const outcome = await verifyAndConfirmBooking({
      booking,
      redirect,
      secret: credentials.clientSecret,
      store,
      requireReal: process.env.WOMPI_ALLOW_TEST !== "true",
      fetchTransaction: async (id) => {
        const accessToken = await getWompiAccessToken(credentials);
        return getPurchaseTransaction(accessToken, id);
      },
      sendEmails: createBookingEmailSender(db),
      notifyIssue: notifyHostOfIssue,
    });
    return NextResponse.json({ outcome }, { headers: NO_STORE });
  } catch (error) {
    console.error("wompi_verify", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "verify_failed" }, { status: 502, headers: NO_STORE });
  }
}