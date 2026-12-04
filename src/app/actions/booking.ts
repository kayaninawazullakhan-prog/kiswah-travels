"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getUser } from "@/lib/auth";
import { rateLimited } from "@/lib/rate-limit";
import { loadOffer, resolveProvider, withTimeout } from "@/lib/providers/registry";
import { newRef } from "@/lib/booking";
import { createCheckoutSession } from "@/lib/stripe";
import { env, paymentsConfigured } from "@/lib/env";
import { logger } from "@/lib/log";
import { sendMail } from "@/lib/mailer";
import type { Offer } from "@/lib/providers/types";

export type BookingState = { error?: string; fieldErrors?: Record<string, string> };

const traveller = z.object({
  title: z.enum(["Mr", "Mrs", "Ms", "Miss", "Mstr", "Dr"]),
  firstName: z.string().trim().min(1, "Required").max(40).regex(/^[\p{L} .'-]+$/u, "Letters only"),
  lastName: z.string().trim().min(1, "Required").max(40).regex(/^[\p{L} .'-]+$/u, "Letters only"),
  dateOfBirth: z.string().optional().refine((v) => !v || (!isNaN(Date.parse(v)) && new Date(v) < new Date()), "Enter a valid past date"),
  type: z.enum(["adult", "child", "infant"]).default("adult"),
  gender: z.enum(["m", "f"]).optional(),
});
const schema = z.object({
  offers: z.string().regex(/^[0-9a-f-]{36}(,[0-9a-f-]{36}){0,5}$/i),
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(120),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
  notes: z.string().trim().max(1000).optional(),
  travellers: z.array(traveller).min(1).max(9),
  terms: z.literal("on", { error: "Please accept the terms to continue" }),
});

export async function createBookingAction(_: BookingState, fd: FormData): Promise<BookingState> {
  if (await rateLimited("booking", 10, 600)) return { error: "Too many requests. Please wait a few minutes and try again." };
  const t: Record<string, Record<string, string>> = {};
  for (const [k, v] of fd.entries()) { const m = /^t(\d+)_(\w+)$/.exec(k); if (m && typeof v === "string") (t[m[1]] ??= {})[m[2]] = v; }
  const raw = { ...Object.fromEntries([...fd.entries()].filter(([k]) => !/^t\d+_/.test(k))), travellers: Object.keys(t).sort().map((k) => t[k]) };
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const fe: Record<string, string> = {};
    for (const i of parsed.error.issues) fe[i.path.join(".")] ??= i.message;
    return { error: "Please check the highlighted fields.", fieldErrors: fe };
  }
  const d = parsed.data;
  const offers = (await Promise.all(d.offers.split(",").map((id) => loadOffer(id)))).filter(Boolean) as Offer[];
  if (offers.length !== d.offers.split(",").length) return { error: "These offers have expired. Please search again." };
  const currency = offers[0].price.currency;
  if (offers.some((o) => o.price.currency !== currency)) return { error: "Selected items use different currencies. Please book them separately." };
  const user = await getUser();
  const ref = newRef();
  const allBookable = offers.every((o) => o.bookable && !o.demo);

  if (!allBookable) {
    // Quote request: nothing is sold, no money is taken. Never presented as a confirmed booking.
    await prisma.booking.create({ data: {
      ref, userId: user?.id, service: ({ flights: "FLIGHT", hotels: "HOTEL", trains: "TRAIN", buses: "BUS", cars: "CAR", transfers: "TRANSFER", cruises: "CRUISE", holidays: "HOLIDAY", activities: "ACTIVITY" } as const)[offers[0].service],
      status: "REQUESTED", paymentStatus: "UNPAID", providerId: offers[0].providerId, offer: offers as never, travellers: d.travellers as never,
      contact: { name: d.name, email: d.email, phone: d.phone } as never, amountMinor: 0, currency,
      notes: `Quote request${offers.some((o) => o.demo) ? " based on illustrative demo content (no real price)" : ""}. ${d.notes ?? ""}`.trim(),
    } });
    void sendMail("kiswahtourstravels@gmail.com", `New quote request ${ref}`, `${d.name} (${d.email}, ${d.phone}) asked for a quote: ${offers.map((o) => o.title).join("; ")}.\n${d.notes ?? ""}`).catch(() => {});
    redirect(`/confirmation/${ref}`);
  }

  // Airlines need exact passenger data. Validate it BEFORE any money is taken.
  for (const o of offers) {
    const types = o.data.paxTypes as string[] | undefined;
    if (types && d.travellers.length !== types.length) return { error: `This fare is for ${types.length} traveller(s). Please enter exactly ${types.length}.` };
  }
  const first = offers[0].data;
  if (first.requiresGender || first.requiresDob) {
    const fe: Record<string, string> = {};
    d.travellers.forEach((t, i) => {
      if (first.requiresGender && !t.gender) fe[`travellers.${i}.gender`] = "Select gender as on passport";
      if (first.requiresDob && !t.dateOfBirth) fe[`travellers.${i}.dateOfBirth`] = "Date of birth is required";
    });
    if (!/^\+\d{8,15}$/.test(d.phone.replace(/[\s()-]/g, ""))) fe.phone = "Use the international format, e.g. +91 98765 43210";
    if (Object.keys(fe).length) return { error: "The airline needs a few more details.", fieldErrors: fe };
  }
  const paxTypes = first.paxTypes as string[] | undefined;
  if (paxTypes) d.travellers.forEach((t, i) => { t.type = paxTypes[i] === "child" ? "child" : paxTypes[i].startsWith("infant") ? "infant" : "adult"; });

  // Bookable: re-price immediately before payment so the customer is never charged a stale price.
  const resolved = await resolveProvider(offers[0].service);
  if (!resolved.provider) return { error: "This service is temporarily unavailable. Please try again later." };
  let minor = 0;
  try {
    for (const o of offers) {
      if (resolved.provider.capabilities.pricing) {
        const p = await withTimeout("price", () => resolved.provider.price(o));
        if (p.minor !== o.price.minor) return { error: "The price changed since your search. Please search again to see the latest price." };
      }
      minor += o.price.minor;
    }
  } catch { return { error: "We could not confirm the current price. Please try again." }; }

  await prisma.booking.create({ data: {
    ref, userId: user?.id, service: ({ flights: "FLIGHT", hotels: "HOTEL", trains: "TRAIN", buses: "BUS", cars: "CAR", transfers: "TRANSFER", cruises: "CRUISE", holidays: "HOLIDAY", activities: "ACTIVITY" } as const)[offers[0].service],
    status: "PENDING_PAYMENT", paymentStatus: "UNPAID", providerId: offers[0].providerId, offer: offers as never, travellers: d.travellers as never,
    contact: { name: d.name, email: d.email, phone: d.phone } as never, amountMinor: minor, currency, notes: d.notes,
  } });
  logger.info("booking created pending payment", { ref });
  redirect(`/payment/${ref}`);
}

export async function startPaymentAction(ref: string): Promise<void> {
  if (await rateLimited("pay", 10, 600)) redirect(`/payment/${ref}?error=rate`);
  const b = await prisma.booking.findUnique({ where: { ref } });
  if (!b || b.status !== "PENDING_PAYMENT") redirect(`/confirmation/${ref}`);
  if (!paymentsConfigured()) redirect(`/payment/${ref}?error=notconfigured`);
  const contact = b.contact as { email: string };
  const offers = (b.offer as unknown as Offer[]);
  let url: string;
  try {
    const s = await createCheckoutSession({ ref, amountMinor: b.amountMinor, currency: b.currency, description: offers.map((o) => o.title).join(" + "), email: contact.email,
      successUrl: `${env().APP_URL}/confirmation/${ref}`, cancelUrl: `${env().APP_URL}/payment/${ref}?error=cancelled` });
    url = s.url;
    await prisma.payment.upsert({ where: { gatewayRef: s.id }, create: { bookingId: b.id, gateway: "stripe", gatewayRef: s.id, amountMinor: b.amountMinor, currency: b.currency, status: "PENDING" }, update: {} });
    await prisma.booking.update({ where: { ref }, data: { paymentStatus: "PENDING" } });
  } catch (e) {
    logger.error("stripe session failed", { ref, err: e instanceof Error ? e.message : "unknown" });
    redirect(`/payment/${ref}?error=gateway`);
  }
  redirect(url);
}
