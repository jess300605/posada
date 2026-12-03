import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseWompiStore } from "@/lib/wompi/store";
import { getWompiAccessToken } from "@/lib/wompi/client";
import { reconcilePending } from "@/lib/wompi/reconcile";
import { createBookingEmailSender, notifyHostOfIssue } from "@/lib/email/send";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

/** Solo quien conozca CRON_SECRET puede llamarla (la programa pg_cron en Supabase). */
function authorized(request: Request): boolean {
  const expected = process.env.CRON_SECRET;
  const given = request.headers.get("x-cron-secret");
  if (!expected || expected.length < 24 || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * POST /api/cron/reconcile
 *   ?dry=1     → no confirma nada, solo informa qué haría
 *   ?hours=72  → amplía la ventana de reservas a revisar (por defecto 3, máximo 72)
 */
export async function POST(request: Request) {
  if (!authorized(request)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const url = new URL(request.url);
  const dryRun = url.searchParams.get("dry") === "1";
  const windowHours = Math.min(72, Math.max(1, Number(url.searchParams.get("hours")) || 3));

  try {
    const credentials = { clientId: env("WOMPI_CLIENT_ID"), clientSecret: env("WOMPI_CLIENT_SECRET") };
    const db = supabaseAdmin();
    const summary = await reconcilePending({
      db,
      store: createSupabaseWompiStore(db),
      requireReal: process.env.WOMPI_ALLOW_TEST !== "true",
      getToken: () => getWompiAccessToken(credentials),
      sendEmails: createBookingEmailSender(db),
      notifyIssue: notifyHostOfIssue,
      windowHours,
      dryRun,
    });
    return NextResponse.json({ dryRun, windowHours, ...summary }, { headers: { "cache-control": "no-store" } });
  } catch (error) {
    console.error("reconcile_failed", error instanceof Error ? error.message : "unknown");
    return NextResponse.json({ error: "reconcile_failed" }, { status: 500 });
  }
}
