import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseWompiStore } from "@/lib/wompi/store";
import { getPurchaseTransaction, getWompiAccessToken } from "@/lib/wompi/client";
import { verifyAndConfirmBooking } from "@/lib/wompi/verify";
import { createBookingEmailSender, notifyHostOfIssue } from "@/lib/email/send";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TRANSACTION_ID = /^[0-9A-Za-z-]{8,64}$/;
const NO_STORE = { "cache-control": "no-store" };

/**
 * POST /api/bookings/[token]/verify  { transactionId }
 * Respaldo del webhook. El token es el public_token de la reserva.
 */
export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!UUID.test(token)) return NextResponse.json({ error: "not_found" }, { status: 404 });

  let transactionId: unknown;
  try {
    ({ transactionId } = (await request.json()) as { transactionId?: unknown });
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (typeof transactionId !== "string" || !TRANSACTION_ID.test(transactionId)) {
    return NextResponse.json({ error: "invalid_transaction" }, { status: 400 });
  }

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
      transactionId,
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