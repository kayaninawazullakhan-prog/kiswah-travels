import { demoMode } from "../env";
import { demoProvider } from "./demo";
import type { Offer, SearchQuery, ServiceKey, ServiceProvider } from "./types";
import { ProviderError } from "./types";
import { prisma } from "../db";
import { logger } from "../log";

/**
 * Real supplier adapters register here, keyed by the value of <SERVICE>_PROVIDER in .env.
 * Example: add `amadeus: () => import("./adapters/amadeus").then(m => m.amadeusFlights())` under `flights`.
 * See docs/API.md for the step-by-step guide and src/lib/providers/adapters/_template.ts.
 */
type Factory = () => Promise<ServiceProvider>;
const REAL: Partial<Record<ServiceKey, Record<string, Factory>>> = {
  flights: { duffel: async () => (await import("./adapters/duffel")).duffelFlights() },
};

const ENV_NAME: Record<ServiceKey, string> = {
  flights: "FLIGHTS_PROVIDER", hotels: "HOTELS_PROVIDER", trains: "TRAINS_PROVIDER", buses: "BUSES_PROVIDER", cars: "CARS_PROVIDER",
  transfers: "TRANSFERS_PROVIDER", cruises: "CRUISES_PROVIDER", holidays: "HOLIDAYS_PROVIDER", activities: "ACTIVITIES_PROVIDER",
};

export type Resolved = { provider: ServiceProvider; connected: boolean } | { provider: null; reason: "NOT_CONNECTED" | "ADAPTER_MISSING"; configured?: string };

export async function resolveProvider(service: ServiceKey): Promise<Resolved> {
  const configured = process.env[ENV_NAME[service]]?.trim().toLowerCase();
  if (configured) {
    const factory = REAL[service]?.[configured];
    if (!factory) return { provider: null, reason: "ADAPTER_MISSING", configured };
    // Admin can switch a provider off without redeploying.
    const row = await prisma.providerSetting.findFirst({ where: { providerId: configured } }).catch(() => null);
    if (row && !row.enabled) return { provider: null, reason: "NOT_CONNECTED", configured };
    return { provider: await factory(), connected: true };
  }
  if (demoMode()) return { provider: demoProvider(service), connected: false };
  return { provider: null, reason: "NOT_CONNECTED" };
}

export function providerEnvName(service: ServiceKey) {
  return ENV_NAME[service];
}

export function listAdapters(service: ServiceKey) {
  return Object.keys(REAL[service] ?? {});
}

/** Run a provider call with a hard timeout and normalised errors + logging (never logs secrets). */
export async function withTimeout<T>(label: string, fn: () => Promise<T>, ms = 12000): Promise<T> {
  const started = Date.now();
  try {
    return await Promise.race([
      fn(),
      new Promise<never>((_, rej) => setTimeout(() => rej(new ProviderError("TIMEOUT", "The provider took too long to respond. Please try again.", 504)), ms)),
    ]);
  } catch (e) {
    const err = e instanceof ProviderError ? e : new ProviderError("UPSTREAM", "The provider returned an error. Please try again.");
    logger.warn("provider call failed", { label, code: err.code, ms: Date.now() - started });
    throw err;
  } finally {
    logger.info("provider call", { label, ms: Date.now() - started });
  }
}

// ---- offer cache so a result can be opened, re-priced and booked later by id ----
export async function saveOffers(offers: Offer[], ttlMin = 45) {
  if (!offers.length) return;
  const expiresAt = new Date(Date.now() + ttlMin * 60_000);
  await prisma.offerCache.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await prisma.offerCache.createMany({ data: offers.map((o) => ({ id: o.id, payload: o as never, expiresAt })), skipDuplicates: true });
}

export async function loadOffer(id: string): Promise<Offer | null> {
  const row = await prisma.offerCache.findFirst({ where: { id, expiresAt: { gt: new Date() } } });
  return row ? (row.payload as unknown as Offer) : null;
}

export type { SearchQuery };
