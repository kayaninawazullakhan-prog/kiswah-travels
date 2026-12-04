import "server-only";
import { AIRPORTS, CITIES, STATIONS } from "../locations";

/** Rule-based understanding used only when no AI model key is configured ("basic mode"). */
export type Slots = {
  intent?: "flights" | "hotels" | "trains" | "buses" | "cars" | "transfers" | "cruises" | "activities" | "events" | "plan" | "research" | "destinations";
  from?: string; to?: string; place?: string; date?: string; returnDate?: string; adults?: number; nights?: number; days?: number; cabin?: string;
};

const NUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, a: 1, couple: 2 };
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const iso = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const n = (s: string) => (NUM[s] ?? Number(s));

export function parseDates(text: string, now = new Date()): string[] {
  const t = text.toLowerCase(); const out: string[] = [];
  for (const m of t.matchAll(/\b(\d{4}-\d{2}-\d{2})\b/g)) out.push(m[1]);
  const mk = (day: number, month: number) => { let y = now.getFullYear(); let d = new Date(y, month, day); if (d < new Date(now.getFullYear(), now.getMonth(), now.getDate())) d = new Date(++y, month, day); return iso(d); };
  for (const m of t.matchAll(/\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(january|february|march|april|may|june|july|august|september|october|november|december)\b/g)) out.push(mk(Number(m[1]), MONTHS.indexOf(m[2])));
  for (const m of t.matchAll(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})(?:st|nd|rd|th)?\b/g)) out.push(mk(Number(m[2]), MONTHS.indexOf(m[1])));
  if (/\btomorrow\b/.test(t)) out.push(iso(new Date(now.getTime() + 864e5)));
  if (/\btoday\b/.test(t)) out.push(iso(now));
  for (const m of t.matchAll(/\bin (\d+|one|two|three|four|five|six|seven) (day|week)s?\b/g)) out.push(iso(new Date(now.getTime() + n(m[1]) * (m[2] === "week" ? 7 : 1) * 864e5)));
  for (const m of t.matchAll(/\b(next|this|on)?\s*(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/g)) {
    const target = DAYS.indexOf(m[2]); let diff = (target - now.getDay() + 7) % 7;
    if (diff === 0 || m[1] === "next") diff = diff === 0 ? 7 : diff + (m[1] === "next" && diff < 7 ? 0 : 0);
    out.push(iso(new Date(now.getTime() + diff * 864e5)));
  }
  return [...new Set(out)];
}

function findAirport(s: string) {
  const q = s.trim().toLowerCase();
  if (!q) return undefined;
  const byCode = AIRPORTS.find((a) => a.code.toLowerCase() === q);
  if (byCode) return byCode.code;
  const hit = AIRPORTS.find((a) => a.sub.toLowerCase() === q || a.name.toLowerCase().includes(q) || a.sub.toLowerCase().startsWith(q));
  return hit?.code;
}

export function parseMessage(text: string, now = new Date()): Slots {
  const t = text.toLowerCase().replace(/[?!]/g, " ");
  const s: Slots = {};
  if (/\b(flight|flights|fly|flying|airfare|plane ticket)\b/.test(t)) s.intent = "flights";
  else if (/\b(hotel|hotels|stay|accommodation|room|resort)\b/.test(t)) s.intent = "hotels";
  else if (/\b(train|trains|rail)\b/.test(t)) s.intent = "trains";
  else if (/\b(bus|buses|coach)\b/.test(t)) s.intent = "buses";
  else if (/\b(car rental|car rentals|rent a car|hire a car|rental car)\b/.test(t)) s.intent = "cars";
  else if (/\b(transfer|transfers|taxi|airport pickup)\b/.test(t)) s.intent = "transfers";
  else if (/\b(cruise|cruises)\b/.test(t)) s.intent = "cruises";
  else if (/\b(event|events|concert|concerts|festival|festivals|match|exhibition)\b/.test(t)) s.intent = "events";
  else if (/\b(activity|activities|tour|tours|things to do|sightseeing|attractions)\b/.test(t)) s.intent = "activities";
  else if (/\b(advisory|visa|weather|safe to travel|travel advice|entry requirements)\b/.test(t)) s.intent = "research";
  else if (/\b(plan|itinerary|holiday|vacation|trip)\b/.test(t)) s.intent = "plan";
  else if (/\b(destination|destinations|where should|where to go)\b/.test(t)) s.intent = "destinations";

  const route = /\bfrom\s+([a-z][a-z .'-]{1,30}?)\s+to\s+([a-z][a-z .'-]{1,30}?)(?=\s+(?:on|next|in|for|this|tomorrow|today|at|with|\d|january|february|march|april|may|june|july|august|september|october|november|december|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b|$)/.exec(t);
  if (route) { s.from = route[1].trim(); s.to = route[2].trim(); }
  else {
    const to = /\b(?:to|in|near|at|for)\s+([a-z][a-z .'-]{1,30}?)(?=\s+(?:on|next|from|for|this|tomorrow|today|with|\d|january|february|march|april|may|june|july|august|september|october|november|december)\b|$)/.exec(t);
    if (to) s.place = to[1].trim();
  }
  const d = parseDates(text, now);
  if (d[0]) s.date = d[0]; if (d[1]) s.returnDate = d[1];
  const p = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:adults?|people|persons?|passengers?|travell?ers?|guests?)\b/.exec(t) ?? /\bfor\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b(?!\s*(?:night|day))/.exec(t);
  if (p) s.adults = n(p[1]); else if (/\bcouple\b/.test(t)) s.adults = 2;
  const nights = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)[\s-]+nights?\b/.exec(t); if (nights) s.nights = n(nights[1]);
  const dayN = /\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)[\s-]+days?\b/.exec(t); if (dayN) s.days = n(dayN[1]);
  if (/\bbusiness class|business\b/.test(t) && s.intent === "flights") s.cabin = "BUSINESS"; else if (/\bfirst class\b/.test(t)) s.cabin = "FIRST"; else if (/\bpremium economy\b/.test(t)) s.cabin = "PREMIUM_ECONOMY";
  return s;
}

export const toAirport = (name?: string) => (name ? findAirport(name) : undefined);
const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());
export const toCity = (name?: string) => { if (!name) return undefined; const hit = CITIES.find((c) => c.name.toLowerCase() === name.toLowerCase()); return hit?.name ?? titleCase(name); };
export const toStation = (name?: string) => { if (!name) return undefined; const q = name.toLowerCase(); return STATIONS.find((x) => x.sub.toLowerCase() === q || x.name.toLowerCase().includes(q))?.name ?? titleCase(name); };
export { iso };
