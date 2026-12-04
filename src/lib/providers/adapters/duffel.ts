import { randomUUID } from "node:crypto";
import { ProviderError, type BookRequest, type Offer, type SearchQuery, type ServiceProvider } from "../types";
import type { Money } from "../../currency";

/**
 * Duffel flights adapter (https://duffel.com/docs/api). Server-side only: the token is read from
 * DUFFEL_API_KEY and is never sent to the browser. A `duffel_test_` token uses Duffel's sandbox.
 */
const BASE = "https://api.duffel.com";
const CABIN: Record<string, string> = { ECONOMY: "economy", PREMIUM_ECONOMY: "premium_economy", BUSINESS: "business", FIRST: "first" };

type DuffelError = { errors?: { message?: string; code?: string }[] };

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const key = process.env.DUFFEL_API_KEY;
  if (!key) throw new ProviderError("NOT_CONNECTED", "Flights provider is not configured.", 503);
  const res = await fetch(BASE + path, {
    ...init,
    headers: { Authorization: `Bearer ${key}`, "Duffel-Version": "v2", Accept: "application/json", "Content-Type": "application/json", ...init.headers },
    cache: "no-store",
  });
  if (res.ok) return (await res.json()) as T;
  const body = (await res.json().catch(() => ({}))) as DuffelError;
  const msg = body.errors?.[0]?.message ?? "";
  if (res.status === 404) throw new ProviderError("UNAVAILABLE", "This fare is no longer available. Please search again.", 409);
  if (res.status === 422) throw new ProviderError("VALIDATION", msg || "The airline rejected the request. Please check the details.", 422);
  if (res.status === 429) throw new ProviderError("UNAVAILABLE", "The flight service is busy. Please try again in a moment.", 429);
  throw new ProviderError("UPSTREAM", "The flight service returned an error. Please try again.");
}

type Seg = {
  departing_at: string; arriving_at: string; origin: { iata_code: string }; destination: { iata_code: string };
  marketing_carrier: { name: string; iata_code: string }; marketing_carrier_flight_number: string; duration?: string;
  passengers?: { baggages?: { type: string; quantity: number }[]; cabin_class_marketing_name?: string }[];
};
type DOffer = {
  id: string; total_amount: string; total_currency: string; expires_at: string; owner: { name: string; iata_code: string };
  passengers: { id: string; type: string }[]; slices: { duration?: string; segments: Seg[] }[];
  conditions?: { refund_before_departure?: { allowed: boolean } | null; change_before_departure?: { allowed: boolean } | null };
};

const isoMinutes = (d?: string) => { const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/.exec(d ?? ""); return m ? Number(m[1] ?? 0) * 1440 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0) : 0; };
const minorOf = (amount: string, currency: string): number => {
  let d = 2; try { d = new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2; } catch { /* keep 2 */ }
  return Math.round(Number(amount) * 10 ** d);
};
const money = (o: { total_amount: string; total_currency: string }): Money => ({ minor: minorOf(o.total_amount, o.total_currency), currency: o.total_currency });

function paxList(q: SearchQuery) {
  const out: { type: string }[] = [];
  for (let i = 0; i < Number(q.adults ?? 1); i++) out.push({ type: "adult" });
  for (let i = 0; i < Number(q.children ?? 0); i++) out.push({ type: "child" });
  for (let i = 0; i < Number(q.infants ?? 0); i++) out.push({ type: "infant_without_seat" });
  return out;
}

function toOffer(o: DOffer, leg: string, cabin: string): Offer {
  const slice = o.slices[0];
  const first = slice.segments[0];
  const last = slice.segments[slice.segments.length - 1];
  const stops = slice.segments.length - 1;
  const minutes = isoMinutes(slice.duration);
  const bag = first.passengers?.[0]?.baggages ?? [];
  const checked = bag.find((b) => b.type === "checked")?.quantity ?? 0;
  const carry = bag.find((b) => b.type === "carry_on")?.quantity ?? 0;
  const refundable = o.conditions?.refund_before_departure?.allowed === true;
  const pax = o.passengers.length;
  return {
    id: randomUUID(), service: "flights", providerId: "duffel", demo: false, bookable: true,
    title: `${first.origin.iata_code} to ${last.destination.iata_code}`,
    subtitle: `${first.marketing_carrier.name} ${first.marketing_carrier.iata_code}${first.marketing_carrier_flight_number}`,
    imageKey: "airportPlane", price: money(o), priceUnit: `total, ${pax} traveller(s)`, refundable,
    tags: [stops ? `${stops} stop` : "Non-stop", cabin.replace("_", " ").toLowerCase()],
    facts: [
      { label: "Departs", value: first.departing_at.slice(0, 16).replace("T", " ") },
      { label: "Arrives", value: last.arriving_at.slice(0, 16).replace("T", " ") },
      { label: "Duration", value: `${Math.floor(minutes / 60)}h ${minutes % 60}m` },
      { label: "Baggage", value: `${checked} checked bag(s), ${carry} cabin bag(s)` },
      { label: "Changes", value: o.conditions?.change_before_departure?.allowed ? "Allowed (fee may apply)" : "Not allowed" },
    ],
    data: {
      airline: first.marketing_carrier.name, airlineCode: first.marketing_carrier.iata_code, from: first.origin.iata_code, to: last.destination.iata_code,
      dep: first.departing_at.slice(0, 16), arr: last.arriving_at.slice(0, 16), minutes, stops, leg,
      duffelOfferId: o.id, expiresAt: o.expires_at, passengerIds: o.passengers.map((p) => p.id), paxTypes: o.passengers.map((p) => p.type),
      adults: o.passengers.filter((p) => p.type === "adult").length, requiresGender: true, requiresDob: true,
      fares: [],
    },
  };
}

async function searchSlice(q: SearchQuery, from: string, to: string, date: string, leg: string): Promise<Offer[]> {
  const res = await call<{ data: { offers: DOffer[] } }>("/air/offer_requests?return_offers=true&supplier_timeout=15000", {
    method: "POST",
    body: JSON.stringify({ data: { slices: [{ origin: from, destination: to, departure_date: date }], passengers: paxList(q), cabin_class: CABIN[q.cabin] ?? "economy" } }),
  });
  return res.data.offers
    .filter((o) => o.slices[0]?.segments?.length)
    .sort((a, b) => Number(a.total_amount) - Number(b.total_amount))
    .slice(0, 40)
    .map((o) => toOffer(o, leg, q.cabin ?? "ECONOMY"));
}

export function duffelFlights(): ServiceProvider {
  const unsupported = (): never => { throw new ProviderError("UNSUPPORTED", "Not supported by this provider", 409); };
  return {
    id: "duffel", label: "Duffel", service: "flights", demo: false,
    capabilities: { search: true, availability: true, pricing: true, details: true, book: true, status: false, cancel: false },

    async search(q) {
      const sets = [searchSlice(q, q.from, q.to, q.date, "outbound")];
      if (q.trip === "round" && q.returnDate) sets.push(searchSlice(q, q.to, q.from, q.returnDate, "inbound"));
      return (await Promise.all(sets)).flat();
    },

    async availability(offer) {
      await call(`/air/offers/${encodeURIComponent(String(offer.data.duffelOfferId))}`);
      return { available: true };
    },

    /** Current supplier price for this offer; the booking flow refuses to charge if it changed. */
    async price(offer) {
      const r = await call<{ data: DOffer }>(`/air/offers/${encodeURIComponent(String(offer.data.duffelOfferId))}`);
      return money(r.data);
    },

    async details(offer) { return offer; },

    async book(req: BookRequest) {
      const ids = (req.offer.data.passengerIds as string[]) ?? [];
      const types = (req.offer.data.paxTypes as string[]) ?? [];
      if (ids.length !== req.travellers.length) throw new ProviderError("VALIDATION", "Traveller count does not match the fare.", 422);
      const phone = req.contact.phone.replace(/[\s()-]/g, "");
      const passengers = req.travellers.map((t, i) => {
        const x = t as typeof t & { gender?: string };
        return {
          id: ids[i], type: types[i], title: t.title.toLowerCase().replace(/\.$/, ""), given_name: t.firstName, family_name: t.lastName,
          born_on: t.dateOfBirth, gender: x.gender, email: req.contact.email, phone_number: phone,
        };
      });
      const fresh = await call<{ data: DOffer }>(`/air/offers/${encodeURIComponent(String(req.offer.data.duffelOfferId))}`);
      if (minorOf(fresh.data.total_amount, fresh.data.total_currency) !== req.offer.price.minor) throw new ProviderError("PRICE_CHANGED", "The fare changed.", 409);
      const order = await call<{ data: { id: string; booking_reference: string } }>("/air/orders", {
        method: "POST",
        body: JSON.stringify({ data: {
          type: "instant", selected_offers: [req.offer.data.duffelOfferId], passengers,
          payments: [{ type: "balance", currency: fresh.data.total_currency, amount: fresh.data.total_amount }],
          metadata: { kiswah_ref: req.paymentRef },
        } }),
      });
      return { providerRef: order.data.booking_reference || order.data.id, status: "confirmed" as const };
    },

    status: async () => unsupported(),
    cancel: async () => unsupported(),
  };
}
