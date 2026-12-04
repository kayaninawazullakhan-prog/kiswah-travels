import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { env } from "./env";

/** Minimal Stripe client over fetch: no SDK, and the secret key never leaves the server. */
export async function createCheckoutSession(p: { ref: string; amountMinor: number; currency: string; description: string; email: string; successUrl: string; cancelUrl: string }) {
  const key = env().STRIPE_SECRET_KEY;
  if (!key) throw new Error("PAYMENTS_NOT_CONFIGURED");
  const body = new URLSearchParams({
    mode: "payment",
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": p.currency.toLowerCase(),
    "line_items[0][price_data][unit_amount]": String(p.amountMinor),
    "line_items[0][price_data][product_data][name]": p.description.slice(0, 120),
    customer_email: p.email,
    client_reference_id: p.ref,
    "metadata[bookingRef]": p.ref,
    success_url: p.successUrl,
    cancel_url: p.cancelUrl,
  });
  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded", "Idempotency-Key": `checkout-${p.ref}-${p.amountMinor}` },
    body,
  });
  if (!res.ok) throw new Error(`STRIPE_${res.status}`);
  return (await res.json()) as { id: string; url: string };
}

/** Verifies the Stripe-Signature header (HMAC-SHA256 over `${t}.${payload}`) with a 5 minute tolerance. */
export function verifyStripeSignature(payload: string, header: string | null, secret: string, toleranceSec = 300) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((kv) => kv.split("=") as [string, string]));
  const t = Number(parts.t);
  const sigs = header.split(",").filter((x) => x.startsWith("v1=")).map((x) => x.slice(3));
  if (!t || !sigs.length || Math.abs(Date.now() / 1000 - t) > toleranceSec) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${payload}`).digest();
  return sigs.some((s) => { const b = Buffer.from(s, "hex"); return b.length === expected.length && timingSafeEqual(b, expected); });
}
