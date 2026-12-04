import "server-only";
import { ProviderError, type Offer, type SearchQuery, type ServiceKey } from "@/lib/providers/types";
import { parseSearch } from "@/lib/providers/schemas";
import { resolveProvider, saveOffers, withTimeout } from "@/lib/providers/registry";
import { logger } from "@/lib/log";

export type SearchOutcome =
  | { status: "ok"; demo: boolean; providerId: string; providerLabel: string; checkedAt: string; offers: Offer[] }
  | { status: "not_connected"; reason: string; message: string }
  | { status: "error"; code: string; message: string; httpStatus: number; fieldErrors?: Record<string, string> };

/** The single entry point for supplier searches. Used by the website API and by LIA's tools. */
export async function runSearch(service: ServiceKey, raw: unknown): Promise<SearchOutcome> {
  const parsed = parseSearch(service, raw);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { status: "error", code: "VALIDATION", httpStatus: 400, message: "Please check your search details.", fieldErrors };
  }
  const q = Object.fromEntries(Object.entries(parsed.data).filter(([, v]) => v !== undefined).map(([k, v]) => [k, String(v)])) as SearchQuery;

  const r = await resolveProvider(service);
  if (!r.provider) {
    return {
      status: "not_connected", reason: r.reason,
      message: r.reason === "ADAPTER_MISSING"
        ? `A provider (${r.configured}) is configured for ${service} but its adapter is not installed yet.`
        : `Live ${service} search is not connected yet.`,
    };
  }
  const provider = r.provider;
  try {
    let offers: Offer[];
    if (service === "flights" && q.trip === "multi" && q.legs) {
      const legs = q.legs.split(",").slice(0, 4).map((l) => { const [from, to, ...d] = l.split("-"); return { from, to, date: d.join("-") }; });
      const sets = await Promise.all(legs.map((leg, i) =>
        withTimeout(`${provider.id}.search`, () => provider.search({ ...q, trip: "oneway", from: leg.from, to: leg.to, date: leg.date })).then((o) => o.map((x) => ({ ...x, data: { ...x.data, leg: `leg${i + 1}` } })))));
      offers = sets.flat();
    } else {
      offers = await withTimeout(`${provider.id}.search`, () => provider.search(q));
    }
    const checkedAt = new Date().toISOString();
    offers = offers.map((o) => ({ ...o, data: { ...o.data, checkedAt } }));
    await saveOffers(offers);
    return { status: "ok", demo: provider.demo, providerId: provider.id, providerLabel: provider.label, checkedAt, offers };
  } catch (e) {
    const err = e instanceof ProviderError ? e : new ProviderError("UPSTREAM", "Search failed. Please try again.");
    logger.error("search failed", { service, code: err.code });
    return { status: "error", code: err.code, message: err.message, httpStatus: err.status };
  }
}
