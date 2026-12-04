import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { EmailKind, PaymentIssue, StoredBooking, WompiWebhookStore } from "./webhook";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function createSupabaseWompiStore(db: SupabaseClient): WompiWebhookStore {
  return {
    async claim(transactionId) {
      const { error } = await db.from("processed_webhooks").insert({ transaction_id: transactionId });
      if (!error) return "claimed";
      if (error.code === "23505") return "duplicate";
      throw new Error(`claim_failed:${error.code}`);
    },

    async release(transactionId) {
      await db.from("processed_webhooks").delete().eq("transaction_id", transactionId);
    },

    async getBooking(id): Promise<StoredBooking | null> {
      if (!UUID.test(id)) return null;
      const { data, error } = await db
        .from("bookings")
        .select("id,status,total,guest_name,guest_email,guest_phone,check_in,check_out,currency,public_token,rooms(name)")
        .eq("id", id)
        .maybeSingle();
      if (error) throw new Error(`booking_read_failed:${error.code}`);
      if (!data) return null;
      const room = Array.isArray(data.rooms) ? data.rooms[0] : data.rooms;
      return {
        id: data.id,
        status: data.status,
        total: data.total,
        guestName: data.guest_name,
        guestEmail: data.guest_email,
        guestPhone: data.guest_phone ?? null,
        checkIn: data.check_in,
        checkOut: data.check_out,
        currency: data.currency,
        roomName: room?.name ?? "Habitación",
        publicToken: data.public_token,
      };
    },

    async confirmBooking(id, paymentReference) {
      const { data, error } = await db.rpc("confirm_booking", {
        p_booking_id: id,
        p_payment_reference: paymentReference,
      });
      if (error) throw new Error(`confirm_failed:${error.code}`);
      if (data === "confirmed" || data === "unchanged" || data === "conflict") return data;
      throw new Error(`confirm_unexpected:${String(data)}`);
    },

    async recordEmailFailure(bookingId: string, kind: EmailKind, error: string) {
      await db
        .from("outbound_emails")
        .upsert({ booking_id: bookingId, kind, last_error: error.slice(0, 500) }, { onConflict: "booking_id,kind" });
    },

    async recordPaymentIssue(issue: PaymentIssue) {
      const { error } = await db.from("payment_issues").upsert(
        {
          transaction_id: issue.transactionId,
          booking_id: issue.bookingId,
          reason: issue.reason,
          amount_paid: issue.amountPaid,
        },
        { onConflict: "transaction_id,reason", ignoreDuplicates: true },
      );
      if (error) throw new Error(`issue_record_failed:${error.code}`);
    },
  };
}

export async function markEmailSent(db: SupabaseClient, bookingId: string, kind: EmailKind) {
  await db
    .from("outbound_emails")
    .upsert(
      { booking_id: bookingId, kind, sent_at: new Date().toISOString(), last_error: null },
      { onConflict: "booking_id,kind" },
    );
}
