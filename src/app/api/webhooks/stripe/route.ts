import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { verifyStripeSignature } from "@/lib/stripe";
import { settlePaidBooking } from "@/lib/booking";
import { prisma } from "@/lib/db";
import { logger } from "@/lib/log";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const secret = env().STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "not configured" }, { status: 503 });
  const payload = await req.text();
  if (!verifyStripeSignature(payload, req.headers.get("stripe-signature"), secret)) {
    logger.warn("stripe webhook signature rejected");
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }
  const event = JSON.parse(payload) as { type: string; data: { object: Record<string, unknown> } };
  const obj = event.data.object as { id: string; payment_status?: string; amount_total?: number; currency?: string; client_reference_id?: string };
  if (event.type === "checkout.session.completed" && obj.payment_status === "paid" && obj.client_reference_id) {
    await settlePaidBooking(obj.client_reference_id, obj.id, obj.amount_total ?? -1, obj.currency ?? "");
  } else if (event.type === "checkout.session.expired" && obj.client_reference_id) {
    await prisma.booking.updateMany({ where: { ref: obj.client_reference_id, status: "PENDING_PAYMENT" }, data: { paymentStatus: "FAILED" } });
  }
  return NextResponse.json({ received: true });
}
