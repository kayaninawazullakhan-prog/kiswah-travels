import "server-only";
import { randomBytes } from "node:crypto";
import { prisma } from "./db";
import { logger } from "./log";
import { resolveProvider, withTimeout } from "./providers/registry";
import type { BookRequest, Offer } from "./providers/types";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const newRef = () => "KT-" + Array.from(randomBytes(8), (b) => ALPHABET[b % ALPHABET.length]).join("");

/** Called ONLY from the verified webhook. Idempotent: replays of the same event do nothing. */
export async function settlePaidBooking(ref: string, gatewayRef: string, amountMinor: number, currency: string) {
  const booking = await prisma.booking.findUnique({ where: { ref } });
  if (!booking) { logger.warn("webhook for unknown booking", { ref }); return; }
  const existing = await prisma.payment.findUnique({ where: { gatewayRef } });
  if (existing?.status === "PAID" && ["CONFIRMED", "FAILED_NEEDS_ACTION"].includes(booking.status)) return;
  if (amountMinor !== booking.amountMinor || currency.toUpperCase() !== booking.currency.toUpperCase()) {
    logger.error("payment amount mismatch", { ref });
    await prisma.booking.update({ where: { ref }, data: { status: "FAILED_NEEDS_ACTION", notes: "Payment amount did not match the booking. Needs manual review." } });
    return;
  }
  await prisma.payment.upsert({
    where: { gatewayRef },
    create: { bookingId: booking.id, gateway: "stripe", gatewayRef, amountMinor, currency: booking.currency, status: "PAID" },
    update: { status: "PAID" },
  });
  await prisma.booking.update({ where: { ref }, data: { status: "PAID", paymentStatus: "PAID" } });

  const offers = (Array.isArray(booking.offer) ? booking.offer : [booking.offer]) as unknown as Offer[];
  const resolved = await resolveProvider(offers[0].service);
  if (!resolved.provider || resolved.provider.demo || !resolved.provider.capabilities.book) {
    await prisma.booking.update({ where: { ref }, data: { status: "FAILED_NEEDS_ACTION", notes: "Payment received but no live provider could confirm the booking. Our team will contact you." } });
    return;
  }
  try {
    const refs: string[] = [];
    for (const offer of offers) {
      const r = await withTimeout("book", () => resolved.provider.book({ offer, travellers: booking.travellers as BookRequest["travellers"], contact: booking.contact as BookRequest["contact"], paymentRef: ref }), 25000);
      refs.push(r.providerRef);
    }
    await prisma.booking.update({ where: { ref }, data: { status: "CONFIRMED", providerRef: refs.join(",") } });
  } catch (e) {
    logger.error("provider booking failed after payment", { ref, err: e instanceof Error ? e.message : "unknown" });
    await prisma.booking.update({ where: { ref }, data: { status: "FAILED_NEEDS_ACTION", notes: "Payment received but the supplier booking failed. Our team will resolve it or refund you." } });
  }
}
