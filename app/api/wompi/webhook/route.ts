import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseWompiStore } from "@/lib/wompi/store";
import { getPurchaseTransaction, getWompiAccessToken } from "@/lib/wompi/client";
import { handleWompiWebhook, type WebhookResponse } from "@/lib/wompi/webhook";
import { createBookingEmailSender, notifyHostOfIssue } from "@/lib/email/send";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function describe(body: Record<string, unknown>): string {
  if (typeof body.error === "string") return body.error;
  if (typeof body.ignored === "string") return `ignored:${body.ignored}`;
  if (body.duplicate) return "duplicate";
  if (body.confirmed) return "confirmed";
  return "ok";
}

/** Anota la llamada (sin cuerpo ni firma). Nunca debe romper el webhook. */
async function logHit(db: SupabaseClient, request: Request, rawBody: string, hasHash: boolean, result: WebhookResponse) {
  try {
    await db.from("webhook_log").insert({
      user_agent: request.headers.get("user-agent")?.slice(0, 200) ?? null,
      has_hash: hasHash,
      body_bytes: Buffer.byteLength(rawBody),
      status: result.status,
      outcome: describe(result.body),
    });
  } catch {
    /* el registro es solo de diagnóstico */
  }
}

export async function POST(request: Request) {
  // Cuerpo CRUDO: la firma se calcula sobre este texto exacto, antes de parsear.
  const rawBody = await request.text();
  const hashHeader = request.headers.get("wompi_hash");
  const db = supabaseAdmin();

  let result: WebhookResponse;
  try {
    const credentials = { clientId: env("WOMPI_CLIENT_ID"), clientSecret: env("WOMPI_CLIENT_SECRET") };
    result = await handleWompiWebhook({
      rawBody,
      hashHeader,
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
  } catch (error) {
    console.error("wompi_webhook_unhandled", error instanceof Error ? error.message : "unknown");
    result = { status: 500, body: { ok: false, error: "unhandled" } };
  }

  await logHit(db, request, rawBody, Boolean(hashHeader), result);
  return NextResponse.json(result.body, { status: result.status });
}
