import "server-only";
import { env } from "../env";

export type Source = { name: string; url: string; retrievedAt: string };
export type Place = { id: string; name: string; address?: string; rating?: number; ratingCount?: number; types?: string[]; mapsUrl?: string; lat?: number; lng?: number; website?: string; openNow?: boolean };
export class GoogleError extends Error { constructor(public code: "NOT_CONFIGURED" | "UPSTREAM" | "TIMEOUT", message: string) { super(message); } }

async function gfetch(url: string, init: RequestInit, ms = 12000) {
  const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms);
  try {
    const res = await fetch(url, { ...init, signal: ac.signal, cache: "no-store" });
    if (!res.ok) throw new GoogleError("UPSTREAM", `Google returned ${res.status}`);
    return (await res.json()) as Record<string, unknown>;
  } catch (e) {
    if (e instanceof GoogleError) throw e;
    throw new GoogleError((e as Error).name === "AbortError" ? "TIMEOUT" : "UPSTREAM", "Google service unreachable");
  } finally { clearTimeout(t); }
}
const mapsKey = () => { const k = env().GOOGLE_MAPS_API_KEY; if (!k) throw new GoogleError("NOT_CONFIGURED", "Google Maps Platform is not connected (GOOGLE_MAPS_API_KEY)."); return k; };
export const mapsConfigured = () => !!env().GOOGLE_MAPS_API_KEY;
export const groundingConfigured = () => !!env().GOOGLE_AI_API_KEY;

/** Places API (New): text search for real places. */
export async function searchPlaces(query: string, limit = 6): Promise<Place[]> {
  const r = await gfetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": mapsKey(), "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.types,places.googleMapsUri,places.location,places.websiteUri,places.currentOpeningHours.openNow" },
    body: JSON.stringify({ textQuery: query, maxResultCount: limit }),
  });
  const places = (r.places as Record<string, unknown>[]) ?? [];
  return places.map((p) => ({
    id: String(p.id), name: String((p.displayName as { text?: string })?.text ?? ""), address: p.formattedAddress as string | undefined, rating: p.rating as number | undefined,
    ratingCount: p.userRatingCount as number | undefined, types: p.types as string[] | undefined, mapsUrl: p.googleMapsUri as string | undefined,
    lat: (p.location as { latitude?: number })?.latitude, lng: (p.location as { longitude?: number })?.longitude, website: p.websiteUri as string | undefined,
    openNow: (p.currentOpeningHours as { openNow?: boolean })?.openNow,
  }));
}

export async function placeDetails(id: string): Promise<Place> {
  const r = await gfetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}`, {
    headers: { "X-Goog-Api-Key": mapsKey(), "X-Goog-FieldMask": "id,displayName,formattedAddress,rating,userRatingCount,types,googleMapsUri,location,websiteUri,currentOpeningHours.openNow" },
  });
  const p = r as Record<string, unknown>;
  return { id: String(p.id), name: String((p.displayName as { text?: string })?.text ?? ""), address: p.formattedAddress as string | undefined, rating: p.rating as number | undefined, ratingCount: p.userRatingCount as number | undefined,
    types: p.types as string[] | undefined, mapsUrl: p.googleMapsUri as string | undefined, lat: (p.location as { latitude?: number })?.latitude, lng: (p.location as { longitude?: number })?.longitude, website: p.websiteUri as string | undefined };
}

/** Geocoding API: address text to coordinates. */
export async function geocode(address: string) {
  const r = await gfetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${mapsKey()}`, {});
  const hit = ((r.results as { formatted_address: string; geometry: { location: { lat: number; lng: number } } }[]) ?? [])[0];
  if (!hit) return null;
  return { address: hit.formatted_address, lat: hit.geometry.location.lat, lng: hit.geometry.location.lng };
}

/** Routes API: distance and duration between two places. */
export async function computeRoute(origin: string, destination: string, mode: "DRIVE" | "WALK" | "TRANSIT" | "BICYCLE" = "DRIVE") {
  const r = await gfetch("https://routes.googleapis.com/directions/v2:computeRoutes", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": mapsKey(), "X-Goog-FieldMask": "routes.duration,routes.distanceMeters" },
    body: JSON.stringify({ origin: { address: origin }, destination: { address: destination }, travelMode: mode }),
  });
  const route = ((r.routes as { duration?: string; distanceMeters?: number }[]) ?? [])[0];
  if (!route) return null;
  return { distanceKm: Math.round(((route.distanceMeters ?? 0) / 1000) * 10) / 10, durationMinutes: Math.round(parseInt(route.duration ?? "0", 10) / 60), mode };
}

/**
 * Search grounding through the Gemini API (Google Search tool). Returns researched text with the web sources
 * Google reports. This is research, NOT booking inventory or confirmed prices.
 */
export async function groundedResearch(question: string): Promise<{ answer: string; sources: Source[] }> {
  const key = env().GOOGLE_AI_API_KEY;
  if (!key) throw new GoogleError("NOT_CONFIGURED", "Google Search grounding is not connected (GOOGLE_AI_API_KEY).");
  const model = "gemini-2.5-flash";
  const r = await gfetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: "You are a travel researcher. Answer briefly and factually using current web information. Say clearly when something is uncertain. Never state live ticket or room prices as facts." }] },
      contents: [{ role: "user", parts: [{ text: question }] }], tools: [{ google_search: {} }],
    }),
  }, 25000);
  const cand = (r.candidates as { content?: { parts?: { text?: string }[] }; groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] } }[])?.[0];
  const retrievedAt = new Date().toISOString();
  const seen = new Set<string>();
  const sources: Source[] = (cand?.groundingMetadata?.groundingChunks ?? []).flatMap((c) => (c.web?.uri && !seen.has(c.web.uri) && seen.add(c.web.uri) ? [{ name: c.web.title ?? c.web.uri, url: c.web.uri, retrievedAt }] : []));
  return { answer: (cand?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim(), sources };
}
