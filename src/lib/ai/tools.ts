/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { z } from "zod";
import { runSearch } from "../search";
import { loadOffer, resolveProvider, withTimeout } from "../providers/registry";
import { ProviderError, SERVICE_LABEL, type Offer, type ServiceKey } from "../providers/types";
import { DESTINATIONS } from "../destinations";
import { computeRoute, groundedResearch, GoogleError, placeDetails, searchPlaces, type Place, type Source } from "../google";
import { searchEvents, EventsError, type EventItem } from "../events/ticketmaster";
import type { ToolDef } from "./provider";

/** Everything the UI may render. The model never writes these: tools produce them from real data. */
export type Block =
  | { type: "offers"; service: ServiceKey; offers: Offer[]; demo: boolean; supplier: string; checkedAt: string }
  | { type: "events"; events: EventItem[]; source: string }
  | { type: "places"; places: Place[] }
  | { type: "sources"; sources: Source[] }
  | { type: "itinerary"; destination: string; days: { day: number; title: string; items: string[] }[]; estimate: { label: string; lines: string[] } }
  | { type: "compare"; rows: { id: string; title: string; price: string; facts: string[]; tags: string[] }[]; summary: string[] }
  | { type: "notice"; tone: "info" | "warn"; text: string };

export type ToolResult = { forModel: unknown; blocks: Block[]; step: string };

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("YYYY-MM-DD");
const iata = z.string().length(3).describe("3-letter IATA airport code, e.g. LHR");
const pax = { adults: z.number().int().min(1).max(9).default(1), children: z.number().int().min(0).max(8).default(0) };

const S = {
  searchFlights: z.object({ from: iata, to: iata, date, returnDate: date.optional(), cabin: z.enum(["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS", "FIRST"]).default("ECONOMY"), ...pax, infants: z.number().int().min(0).max(9).default(0) }),
  searchHotels: z.object({ city: z.string().min(2), checkin: date, checkout: date, rooms: z.number().int().min(1).max(5).default(1), adults: z.number().int().min(1).max(12).default(2), children: z.number().int().min(0).max(8).default(0) }),
  searchTrains: z.object({ from: z.string().min(2), to: z.string().min(2), date, ...pax, klass: z.enum(["STANDARD", "FIRST", "SLEEPER"]).default("STANDARD") }),
  searchBuses: z.object({ from: z.string().min(2), to: z.string().min(2), date, adults: z.number().int().min(1).max(9).default(1) }),
  searchCars: z.object({ pickup: z.string().min(2), pickupDate: date, dropoffDate: date, pickupTime: z.string().default("10:00"), dropoffTime: z.string().default("10:00"), age: z.number().int().min(18).max(99).default(30) }),
  searchTransfers: z.object({ pickup: z.string().min(2), destination: z.string().min(2), date, time: z.string().default("10:00"), adults: z.number().int().min(1).max(16).default(2), luggage: z.number().int().min(0).max(20).default(2) }),
  searchCruises: z.object({ region: z.string().default("Anywhere"), nights: z.enum(["any", "3-5", "6-9", "10+"]).default("any"), month: z.string().regex(/^\d{4}-\d{2}$/).optional() }),
  searchActivities: z.object({ destination: z.string().min(2), date: date.optional(), category: z.string().default("any"), adults: z.number().int().min(1).max(12).default(2) }),
  searchEvents: z.object({ city: z.string().optional(), keyword: z.string().optional(), from: date.optional(), to: date.optional() }),
  searchDestinations: z.object({ query: z.string().min(2).describe("country, city, region or theme") }),
  researchTravelInformation: z.object({ question: z.string().min(5).max(300).describe("What to research, e.g. 'Current travel advisory for Turkey'") }),
  getPlaceDetails: z.object({ query: z.string().min(2).describe("place name and city, e.g. 'Burj Khalifa Dubai'") }),
  calculateRoutes: z.object({ origin: z.string().min(2), destination: z.string().min(2), mode: z.enum(["DRIVE", "WALK", "TRANSIT", "BICYCLE"]).default("DRIVE") }),
  compareTravelOptions: z.object({ offerIds: z.array(z.string()).min(2).max(6) }),
  buildTravelItinerary: z.object({ destination: z.string().min(2), days: z.number().int().min(1).max(14), travellers: z.number().int().min(1).max(9).default(2), flightOfferIds: z.array(z.string()).max(2).optional(), hotelOfferId: z.string().optional() }),
  validateAvailability: z.object({ offerId: z.string() }),
  createBooking: z.object({ offerIds: z.array(z.string()).min(1).max(6) }),
};
export type ToolName = keyof typeof S;

const DESC: Record<ToolName, string> = {
  searchFlights: "Search live flight offers from the connected flight supplier. Use IATA airport codes.",
  searchHotels: "Search hotel offers from the connected hotel supplier.",
  searchTrains: "Search train journeys.", searchBuses: "Search bus journeys.", searchCars: "Search car rentals.", searchTransfers: "Search airport/city transfers.",
  searchCruises: "Search cruises.", searchActivities: "Search tours and activities.",
  searchEvents: "Find real events (concerts, sports, festivals) from the Ticketmaster Discovery API.",
  searchDestinations: "Look up destination guides held on this website.",
  researchTravelInformation: "Research current published information (advisories, attractions, airports, local transport) via Google Search grounding. Returns sources. NOT booking inventory.",
  getPlaceDetails: "Look up a real place with Google Places.", calculateRoutes: "Distance and travel time via Google Routes.",
  compareTravelOptions: "Compare previously returned offers by id.",
  buildTravelItinerary: "Build a day-by-day itinerary from destination guides and optionally chosen offers. Totals are only from selected offers.",
  validateAvailability: "Re-check one offer's current price and availability with its supplier.",
  createBooking: "Never books. Returns the checkout link where the customer reviews the summary and confirms.",
};

export const TOOLS: ToolDef[] = (Object.keys(S) as ToolName[]).map((n) => {
  const schema = z.toJSONSchema(S[n]) as Record<string, unknown>;
  delete schema.$schema;
  return { name: n, description: DESC[n], schema };
});

const compact = (o: Offer) => ({ id: o.id, title: o.title, subtitle: o.subtitle, price: `${(o.price.minor / 100).toFixed(2)} ${o.price.currency}`, unit: o.priceUnit, refundable: o.refundable, demo: o.demo, bookable: o.bookable, tags: o.tags.slice(0, 4), facts: o.facts.slice(0, 4).map((f) => `${f.label}: ${f.value}`), rating: o.rating, stars: o.stars });

async function search(service: ServiceKey, input: Record<string, unknown>, label: string): Promise<ToolResult> {
  const out = await runSearch(service, input);
  if (out.status === "not_connected") return { forModel: { status: "not_connected", message: out.message }, blocks: [{ type: "notice", tone: "warn", text: `${SERVICE_LABEL[service]}: ${out.message} No live results can be shown.` }], step: `${label}: not connected` };
  if (out.status === "error") return { forModel: { status: "error", code: out.code, message: out.message, fieldErrors: out.fieldErrors }, blocks: [{ type: "notice", tone: "warn", text: out.message }], step: `${label}: ${out.code}` };
  const top = out.offers.slice().sort((a, b) => a.price.minor - b.price.minor).slice(0, 8);
  return {
    forModel: { status: "ok", supplier: out.providerLabel, demo: out.demo, checkedAt: out.checkedAt, total: out.offers.length, note: out.demo ? "DEMO sample data, not real prices." : "Live supplier data.", offers: top.map(compact) },
    blocks: [{ type: "offers", service, offers: top, demo: out.demo, supplier: out.providerLabel, checkedAt: out.checkedAt }],
    step: `${label} via ${out.providerLabel}: ${out.offers.length} result(s)${out.demo ? " (demo content)" : ""}`,
  };
}

const notConnected = (what: string, text: string): ToolResult => ({ forModel: { status: "not_connected", message: text }, blocks: [{ type: "notice", tone: "warn", text }], step: `${what}: not connected` });
const money = (m: { minor: number; currency: string }) => `${(m.minor / 100).toFixed(2)} ${m.currency}`;

export async function executeTool(name: string, rawInput: unknown): Promise<ToolResult> {
  if (!(name in S)) return { forModel: { status: "error", message: "Unknown tool" }, blocks: [], step: `unknown tool ${name}` };
  const tool = name as ToolName;
  const parsed = S[tool].safeParse(rawInput);
  if (!parsed.success) return { forModel: { status: "error", message: "Invalid input", issues: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) }, blocks: [], step: `${tool}: invalid input` };
  const i = parsed.data as any;
  try {
    switch (tool) {
      case "searchFlights": return await search("flights", { trip: i.returnDate ? "round" : "oneway", from: i.from.toUpperCase(), to: i.to.toUpperCase(), date: i.date, returnDate: i.returnDate, adults: i.adults, children: i.children, infants: i.infants, cabin: i.cabin }, `Flights ${i.from.toUpperCase()} to ${i.to.toUpperCase()}`);
      case "searchHotels": return await search("hotels", i, `Hotels in ${i.city}`);
      case "searchTrains": return await search("trains", i, `Trains ${i.from} to ${i.to}`);
      case "searchBuses": return await search("buses", i, `Buses ${i.from} to ${i.to}`);
      case "searchCars": return await search("cars", { ...i, dropoff: i.pickup }, `Car rentals in ${i.pickup}`);
      case "searchTransfers": return await search("transfers", i, `Transfers ${i.pickup} to ${i.destination}`);
      case "searchCruises": return await search("cruises", i, "Cruises");
      case "searchActivities": return await search("activities", i, `Activities in ${i.destination}`);
      case "searchEvents": {
        const events = await searchEvents(i);
        return { forModel: { status: "ok", source: "Ticketmaster Discovery API", total: events.length, events: events.map((e) => ({ name: e.name, date: e.date, venue: e.venue, city: e.city, priceFrom: e.priceFrom, url: e.url })) }, blocks: [{ type: "events", events, source: "Ticketmaster" }], step: `Events via Ticketmaster: ${events.length} result(s)` };
      }
      case "searchDestinations": {
        const q = i.query.toLowerCase();
        const hits = DESTINATIONS.filter((d) => `${d.name} ${d.country} ${d.region} ${d.attractions.join(" ")}`.toLowerCase().includes(q)).slice(0, 5);
        return { forModel: { status: "ok", source: "Kiswah destination guides (editorial)", destinations: hits.map((d) => ({ slug: d.slug, name: d.name, country: d.country, blurb: d.blurb, attractions: d.attractions, bestTime: d.info.bestTime, airport: d.info.airport })) }, blocks: [], step: `Destination guides: ${hits.length} match(es)` };
      }
      case "researchTravelInformation": {
        const r = await groundedResearch(i.question);
        return { forModel: { status: "ok", note: "Researched web information, not confirmed inventory or prices.", answer: r.answer, sources: r.sources.map((s) => s.url) }, blocks: r.sources.length ? [{ type: "sources", sources: r.sources }] : [], step: `Google Search grounding: ${r.sources.length} source(s)` };
      }
      case "getPlaceDetails": {
        const places = await searchPlaces(i.query, 1);
        const p = places[0] ? await placeDetails(places[0].id).catch(() => places[0]) : null;
        return { forModel: p ? { status: "ok", place: p } : { status: "ok", place: null, message: "No match" }, blocks: p ? [{ type: "places", places: [p] }] : [], step: `Google Places: ${p ? p.name : "no match"}` };
      }
      case "calculateRoutes": {
        const r = await computeRoute(i.origin, i.destination, i.mode);
        return { forModel: r ? { status: "ok", ...r, source: "Google Routes" } : { status: "ok", message: "No route found" }, blocks: [], step: "Google Routes" };
      }
      case "compareTravelOptions": {
        const offers = (await Promise.all((i.offerIds as string[]).map((id) => loadOffer(id)))).filter(Boolean) as Offer[];
        if (offers.length < 2) return { forModel: { status: "error", message: "Some offers expired. Search again." }, blocks: [{ type: "notice", tone: "warn", text: "Some of those offers have expired. Please search again." }], step: "Compare: offers expired" };
        const label = (o: Offer) => (o.subtitle ? `${o.title} (${o.subtitle})` : o.title);
        const cheapest = offers.reduce((a, b) => (b.price.minor < a.price.minor ? b : a));
        const mins = (o: Offer) => Number(o.data.minutes ?? 0);
        const fastest = offers.some((o) => mins(o)) ? offers.reduce((a, b) => (mins(b) && mins(b) < mins(a) ? b : a)) : null;
        const nonRef = offers.filter((o) => !o.refundable);
        const summary = [`Cheapest: ${label(cheapest)}`, ...(fastest ? [`Fastest: ${label(fastest)}`] : []), ...(nonRef.length ? [`Non-refundable: ${nonRef.map(label).join(", ")}`] : [])];
        const rows = offers.map((o) => ({ id: o.id, title: label(o), price: money(o.price), facts: o.facts.slice(0, 4).map((f) => `${f.label}: ${f.value}`), tags: o.tags }));
        return { forModel: { status: "ok", summary, rows }, blocks: [{ type: "compare", rows, summary }], step: `Compared ${offers.length} offers` };
      }
      case "buildTravelItinerary": {
        const q = i.destination.toLowerCase();
        const d = DESTINATIONS.find((x) => x.name.toLowerCase() === q || x.slug === q || x.country.toLowerCase() === q) ?? DESTINATIONS.find((x) => `${x.name} ${x.country}`.toLowerCase().includes(q));
        if (!d) return { forModel: { status: "not_found", message: "No destination guide for that place. Use researchTravelInformation or searchActivities instead." }, blocks: [{ type: "notice", tone: "info", text: `I have no guide for “${i.destination}” yet, so I can't build a reliable day plan from our own content.` }], step: "Itinerary: no guide" };
        const days = Array.from({ length: i.days }, (_, k) => ({ day: k + 1, title: k === 0 ? `Arrive in ${d.name}` : k === i.days - 1 && i.days > 1 ? "Final day and departure" : `Explore ${d.name}`, items: [d.attractions[(k * 2) % d.attractions.length], ...(d.attractions.length > 1 ? [d.attractions[(k * 2 + 1) % d.attractions.length]] : [])] }));
        const ids = [...(i.flightOfferIds ?? []), ...(i.hotelOfferId ? [i.hotelOfferId] : [])] as string[];
        const picked = (await Promise.all(ids.map((id) => loadOffer(id)))).filter(Boolean) as Offer[];
        const live = picked.filter((o) => o.bookable && !o.demo);
        const lines = picked.length ? picked.map((o) => `${o.title}: ${money(o.price)} (${o.demo ? "demo sample, not a real price" : "supplier price, re-verified before payment"})`) : ["No offers selected yet, so no total can be shown."];
        const label = picked.length && live.length === picked.length ? "Supplier prices (each item is booked and paid separately)" : picked.length ? "Includes demo samples: this is NOT a real price" : "No estimate";
        return { forModel: { status: "ok", destination: d.name, bestTime: d.info.bestTime, days, estimateLabel: label, lines }, blocks: [{ type: "itinerary", destination: d.name, days, estimate: { label, lines } }], step: `Itinerary for ${d.name}` };
      }
      case "validateAvailability": {
        const o = await loadOffer(i.offerId);
        if (!o) return { forModel: { status: "expired" }, blocks: [{ type: "notice", tone: "warn", text: "That offer has expired. Please search again." }], step: "Validate: expired" };
        if (o.demo || !o.bookable) return { forModel: { status: "not_verifiable", message: "Demo or non-bookable offer: cannot be verified with a supplier." }, blocks: [], step: "Validate: demo offer" };
        const r = await resolveProvider(o.service);
        if (!r.provider) return notConnected("Validate", "Supplier not connected.");
        const cur = await withTimeout("price", () => r.provider!.price(o));
        const changed = cur.minor !== o.price.minor;
        return { forModel: { status: "ok", verified: !changed, currentPrice: money(cur), previousPrice: money(o.price), changed }, blocks: [], step: `Re-validated with ${r.provider.label}: ${changed ? "price changed" : "price confirmed"}` };
      }
      case "createBooking":
        return { forModel: { status: "needs_customer_confirmation", checkoutUrl: `/checkout?offers=${(i.offerIds as string[]).join(",")}`, message: "I cannot book or take payment. The customer reviews the full summary on the checkout page and confirms there." }, blocks: [{ type: "notice", tone: "info", text: "To book, open checkout, review the full summary and confirm. LIA never books or pays on your behalf." }], step: "Prepared checkout link (no booking made)" };
    }
  } catch (e) {
    const msg = e instanceof ProviderError || e instanceof GoogleError || e instanceof EventsError ? e.message : "That service failed. Please try again.";
    const code = (e as { code?: string }).code ?? "ERROR";
    return { forModel: { status: code === "NOT_CONFIGURED" ? "not_connected" : "error", message: msg }, blocks: [{ type: "notice", tone: "warn", text: msg }], step: `${tool}: ${code}` };
  }
}
