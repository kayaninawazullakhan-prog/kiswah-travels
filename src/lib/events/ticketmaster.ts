/* eslint-disable @typescript-eslint/no-explicit-any */
import "server-only";
import { env } from "../env";

export type EventItem = { id: string; name: string; date?: string; time?: string; venue?: string; city?: string; country?: string; image?: string; url: string; priceFrom?: { min: number; max: number; currency: string }; status?: string; category?: string; source: string };
export class EventsError extends Error { constructor(public code: "NOT_CONFIGURED" | "UPSTREAM", message: string) { super(message); } }
export const eventsConfigured = () => !!env().TICKETMASTER_API_KEY;

/** Ticketmaster Discovery API. Only returns what Ticketmaster supplies: nothing is invented. */
export async function searchEvents(p: { city?: string; keyword?: string; from?: string; to?: string; limit?: number }): Promise<EventItem[]> {
  const key = env().TICKETMASTER_API_KEY;
  if (!key) throw new EventsError("NOT_CONFIGURED", "Events are not connected (TICKETMASTER_API_KEY).");
  const u = new URL("https://app.ticketmaster.com/discovery/v2/events.json");
  u.searchParams.set("apikey", key); u.searchParams.set("size", String(p.limit ?? 8)); u.searchParams.set("sort", "date,asc");
  if (p.city) u.searchParams.set("city", p.city);
  if (p.keyword) u.searchParams.set("keyword", p.keyword);
  if (p.from) u.searchParams.set("startDateTime", `${p.from}T00:00:00Z`);
  if (p.to) u.searchParams.set("endDateTime", `${p.to}T23:59:59Z`);
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 12000);
  try {
    const res = await fetch(u, { signal: ac.signal, cache: "no-store" });
    if (!res.ok) throw new EventsError("UPSTREAM", `Ticketmaster returned ${res.status}`);
    const j = (await res.json()) as { _embedded?: { events?: Record<string, any>[] } };
    return (j._embedded?.events ?? []).map((e) => {
      const venue = e._embedded?.venues?.[0];
      const img = (e.images as { url: string; width: number; ratio?: string }[] | undefined)?.filter((i) => i.ratio === "16_9").sort((a, b) => b.width - a.width)[0]?.url;
      const pr = e.priceRanges?.[0];
      return {
        id: String(e.id), name: String(e.name), date: e.dates?.start?.localDate, time: e.dates?.start?.localTime, venue: venue?.name, city: venue?.city?.name, country: venue?.country?.countryCode,
        image: img?.startsWith("https://") ? img : undefined, url: String(e.url), status: e.dates?.status?.code, category: e.classifications?.[0]?.segment?.name,
        priceFrom: pr ? { min: pr.min, max: pr.max, currency: pr.currency } : undefined, source: "Ticketmaster",
      } satisfies EventItem;
    });
  } catch (e) {
    if (e instanceof EventsError) throw e;
    throw new EventsError("UPSTREAM", "Events service unreachable");
  } finally { clearTimeout(t); }
}
