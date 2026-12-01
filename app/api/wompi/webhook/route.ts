import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseWompiStore } from "@/lib/wompi/store";
import { getPurchaseTransaction, getWompiAccessToken } from "@/lib/wompi/client";
import { handleWompiWebhook } from "@/lib/wompi/webhook";
import { createBookingEmailSender, notifyHostOfIssue } from "@/lib/email/send";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  // Cuerpo CRUDO: la firma se calcula sobre este texto exacto, antes de parsear.
  const rawBody = await request.text();
  const credentials = { clientId: env("WOMPI_CLIENT_ID"), clientSecret: env("WOMPI_CLIENT_SECRET") };
  const db = supabaseAdmin();

  const result = await handleWompiWebhook({
    rawBody,
    hashHeader: request.headers.get("wompi_hash"),
    secret: credentials.clientSecret,
    store: createSupabaseWompiStore(db),
    // Estricto por defecto. Solo se permiten pagos de prueba con WOMPI_ALLOW_TEST=true.
    requireReal: process.env.WOMPI_ALLOW_TEST !== "true",
    verifyTransaction: async (id) => {
      const token = await getWompiAccessToken(credentials);
      return getPurchaseTransaction(token, id);
    },
    sendEmails: createBookingEmailSender(db),
    notifyIssue: notifyHostOfIssue,
  });

  return NextResponse.json(result.body, { status: result.status });
}
