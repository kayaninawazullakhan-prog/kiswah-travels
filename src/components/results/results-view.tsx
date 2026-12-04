"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, PlugZap, SearchX, SlidersHorizontal } from "lucide-react";
import { OfferCard, OfferSkeleton } from "./offer-card";
import { usePrefs, Price } from "../prefs-context";
import { convert, digits } from "@/lib/currency";
import { SERVICE_LABEL, type Offer, type ServiceKey } from "@/lib/providers/types";

type ApiBody =
  | { status: "ok"; demo: boolean; offers: Offer[] }
  | { status: "not_connected"; reason: string; message: string }
  | { status: "error"; code: string; message: string; fieldErrors?: Record<string, string> };

type Facet = { id: string; label: string; get: (o: Offer) => string[] };
const s = (o: Offer, k: string) => String(o.data[k] ?? "");
const n = (o: Offer, k: string) => Number(o.data[k] ?? 0);
const hourBucket = (iso: string) => { const h = Number(iso.slice(11, 13)); return h < 6 ? "Night (00-06)" : h < 12 ? "Morning (06-12)" : h < 18 ? "Afternoon (12-18)" : "Evening (18-24)"; };

const FACETS: Record<ServiceKey, Facet[]> = {
  flights: [
    { id: "stops", label: "Stops", get: (o) => [n(o, "stops") === 0 ? "Non-stop" : `${n(o, "stops")} stop`] },
    { id: "airline", label: "Airlines", get: (o) => [s(o, "airline")] },
    { id: "dep", label: "Departure time", get: (o) => [hourBucket(s(o, "dep"))] },
  ],
  hotels: [
    { id: "stars", label: "Star rating", get: (o) => [`${o.stars} stars`] },
    { id: "prop", label: "Property type", get: (o) => [s(o, "property")] },
    { id: "amen", label: "Amenities", get: (o) => o.tags },
  ],
  trains: [{ id: "klass", label: "Travel class", get: (o) => [s(o, "klass")] }, { id: "chg", label: "Changes", get: (o) => [n(o, "changes") ? `${n(o, "changes")} change` : "Direct"] }, { id: "dep", label: "Departure time", get: (o) => [hourBucket(s(o, "dep"))] }],
  buses: [{ id: "type", label: "Bus type", get: (o) => [s(o, "busType")] }, { id: "amen", label: "Amenities", get: (o) => o.tags }, { id: "dep", label: "Departure time", get: (o) => [hourBucket(s(o, "dep"))] }],
  cars: [{ id: "cat", label: "Category", get: (o) => [s(o, "category")] }, { id: "tr", label: "Transmission", get: (o) => [s(o, "transmission")] }, { id: "fuel", label: "Fuel type", get: (o) => [s(o, "fuel")] }],
  transfers: [{ id: "veh", label: "Vehicle", get: (o) => [s(o, "vehicle")] }],
  cruises: [{ id: "nights", label: "Length", get: (o) => [n(o, "nights") <= 5 ? "3-5 nights" : n(o, "nights") <= 9 ? "6-9 nights" : "10+ nights"] }],
  holidays: [{ id: "style", label: "Holiday style", get: (o) => [s(o, "style")] }],
  activities: [{ id: "cat", label: "Category", get: (o) => [s(o, "category").replace("-", " ")] }],
};

type Sort = { id: string; label: string; fn: (a: Offer, b: Offer, toMajor: (o: Offer) => number) => number };
const priceSort: Sort = { id: "price", label: "Lowest price", fn: (a, b, p) => p(a) - p(b) };
const ratingSort: Sort = { id: "rating", label: "Top rated", fn: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) };
const SORTS: Record<ServiceKey, Sort[]> = {
  flights: [priceSort, { id: "fast", label: "Fastest", fn: (a, b) => n(a, "minutes") - n(b, "minutes") }, { id: "early", label: "Earliest departure", fn: (a, b) => s(a, "dep").localeCompare(s(b, "dep")) }],
  hotels: [priceSort, ratingSort, { id: "stars", label: "Star rating", fn: (a, b) => (b.stars ?? 0) - (a.stars ?? 0) }, { id: "dist", label: "Distance from centre", fn: (a, b) => n(a, "distanceKm") - n(b, "distanceKm") }],
  trains: [priceSort, { id: "fast", label: "Fastest", fn: (a, b) => n(a, "minutes") - n(b, "minutes") }, { id: "early", label: "Earliest departure", fn: (a, b) => s(a, "dep").localeCompare(s(b, "dep")) }],
  buses: [priceSort, { id: "fast", label: "Fastest", fn: (a, b) => n(a, "minutes") - n(b, "minutes") }, { id: "early", label: "Earliest departure", fn: (a, b) => s(a, "dep").localeCompare(s(b, "dep")) }],
  cars: [priceSort, ratingSort],
  transfers: [priceSort],
  cruises: [priceSort, { id: "nights", label: "Shortest first", fn: (a, b) => n(a, "nights") - n(b, "nights") }],
  holidays: [priceSort],
  activities: [priceSort, ratingSort],
};

const LEG_LABEL = (k: string) => (k === "outbound" ? "Outbound flight" : k === "inbound" ? "Return flight" : k.startsWith("leg") ? `Flight ${k.slice(3)}` : "");

export function ResultsView({ service, qs }: { service: ServiceKey; qs: string }) {
  const { price: fmt, currency, rates, locale } = usePrefs();
  const router = useRouter();
  const [state, setState] = useState<"loading" | "ok" | "not_connected" | "error">("loading");
  const [body, setBody] = useState<ApiBody | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [sel, setSel] = useState<Record<string, Set<string>>>({});
  const [sort, setSort] = useState(SORTS[service][0].id);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [minRating, setMinRating] = useState(0);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [showFilters, setShowFilters] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const ac = new AbortController();
    setState("loading");
    fetch(`/api/search/${service}?${qs}`, { signal: ac.signal })
      .then(async (r) => ({ r, j: (await r.json()) as ApiBody }))
      .then(({ j }) => {
        setBody(j);
        if (j.status === "ok") { setOffers(j.offers); setState("ok"); setMaxPrice(null); setSel({}); setPicked({}); }
        else setState(j.status === "not_connected" ? "not_connected" : "error");
      })
      .catch((e) => { if (e.name !== "AbortError") { setBody({ status: "error", code: "NETWORK", message: "We could not reach the server. Check your connection and try again." }); setState("error"); } });
    return () => ac.abort();
  }, [service, qs, attempt]);

  const toMajor = useMemo(() => (o: Offer) => convert(o.price, currency, rates).minor / 10 ** digits(currency, locale), [currency, rates, locale]);
  const prices = offers.map(toMajor);
  const lo = prices.length ? Math.floor(Math.min(...prices)) : 0;
  const hi = prices.length ? Math.ceil(Math.max(...prices)) : 0;
  const cap = maxPrice ?? hi;

  const facets = FACETS[service].map((f) => {
    const counts = new Map<string, number>();
    offers.forEach((o) => new Set(f.get(o)).forEach((v) => v && counts.set(v, (counts.get(v) ?? 0) + 1)));
    return { ...f, values: [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10) };
  }).filter((f) => f.values.length > 1);

  const visible = offers
    .filter((o) => toMajor(o) <= cap)
    .filter((o) => (o.rating ?? 10) >= minRating)
    .filter((o) => facets.every((f) => !sel[f.id]?.size || f.get(o).some((v) => sel[f.id].has(v))))
    .sort((a, b) => (SORTS[service].find((x) => x.id === sort) ?? SORTS[service][0]).fn(a, b, toMajor));

  const groups = service === "flights" ? [...new Set(offers.map((o) => s(o, "leg") || "outbound"))] : [""];
  const multi = groups.length > 1;
  const allPicked = multi && groups.every((g) => picked[g]);
  const total = groups.reduce((sum, g) => { const o = offers.find((x) => x.id === picked[g]); return o ? { minor: sum.minor + convert(o.price, currency, rates).minor, currency } : sum; }, { minor: 0, currency });

  const toggle = (fid: string, v: string) => setSel((p) => { const set = new Set(p[fid] ?? []); if (set.has(v)) set.delete(v); else set.add(v); return { ...p, [fid]: set }; });
  const anyFilter = Object.values(sel).some((x) => x.size) || cap < hi || minRating > 0;

  if (state === "loading") {
    return (
      <div role="status" aria-live="polite" aria-label="Loading results" className="space-y-4">
        <p className="text-sm font-medium text-muted">Searching {SERVICE_LABEL[service].toLowerCase()}…</p>
        {Array.from({ length: 4 }).map((_, i) => <OfferSkeleton key={i} />)}
      </div>
    );
  }

  if (state === "not_connected" && body?.status === "not_connected") {
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sky text-primary"><PlugZap /></span>
        <h2 className="mt-4 text-2xl font-extrabold">Live {SERVICE_LABEL[service].toLowerCase()} are not connected yet</h2>
        <p className="mx-auto mt-2 max-w-md text-muted">{body.message} We do not show prices or availability we cannot verify. Our team can still arrange this for you.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/contact" className="btn btn-primary">Ask our team</Link>
          <a href="tel:+918688456166" className="btn btn-outline">Call +91 86884 56166</a>
        </div>
      </div>
    );
  }

  if (state === "error" && body?.status === "error") {
    return (
      <div role="alert" className="card mx-auto max-w-2xl p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-danger"><AlertTriangle /></span>
        <h2 className="mt-4 text-2xl font-extrabold">{body.code === "VALIDATION" ? "Check your search" : "Something went wrong"}</h2>
        <p className="mt-2 text-muted">{body.message}</p>
        {body.fieldErrors && <ul className="mt-3 text-sm text-danger">{Object.values(body.fieldErrors).map((e) => <li key={e}>{e}</li>)}</ul>}
        <div className="mt-6 flex justify-center gap-3">
          {body.code !== "VALIDATION" && <button className="btn btn-primary" onClick={() => setAttempt((a) => a + 1)}>Try again</button>}
          <button className="btn btn-outline" onClick={() => router.back()}>Change search</button>
        </div>
      </div>
    );
  }

  const isDemo = body?.status === "ok" && body.demo;
  return (
    <div>
      {isDemo && (
        <div className="mb-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="note">
          <b>Demo content.</b> No real supplier is connected, so these results are illustrative samples with invented names, times and prices. You can request a quote from our team, but sample items cannot be booked.
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <button className="btn btn-outline mb-3 w-full lg:hidden" onClick={() => setShowFilters((x) => !x)} aria-expanded={showFilters}><SlidersHorizontal size={16} />Filters {anyFilter && "(active)"}</button>
          <div className={`card space-y-6 p-5 ${showFilters ? "block" : "hidden"} lg:block`}>
            <div className="flex items-center justify-between"><h2 className="text-base font-extrabold">Filters</h2>{anyFilter && <button className="text-xs font-semibold text-primary hover:underline" onClick={() => { setSel({}); setMaxPrice(null); setMinRating(0); }}>Clear all</button>}</div>
            {offers.length > 1 && (
              <div>
                <div className="mb-1 flex justify-between text-sm"><label htmlFor="pr" className="font-bold text-navy">Max price</label><span className="font-semibold text-primary">{fmt({ minor: Math.round(cap * 10 ** digits(currency, locale)), currency })}</span></div>
                <input id="pr" type="range" min={lo} max={hi} step={Math.max(1, Math.round((hi - lo) / 50))} value={cap} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full accent-primary" />
              </div>
            )}
            {offers.some((o) => o.rating != null) && (
              <div>
                <label htmlFor="rt" className="mb-1 block text-sm font-bold text-navy">Guest rating</label>
                <select id="rt" className="field" value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
                  <option value={0}>Any</option><option value={7}>Good: 7+</option><option value={8}>Very good: 8+</option><option value={9}>Exceptional: 9+</option>
                </select>
              </div>
            )}
            {facets.map((f) => (
              <fieldset key={f.id}>
                <legend className="mb-2 text-sm font-bold text-navy">{f.label}</legend>
                <div className="space-y-1.5">
                  {f.values.map(([v, c]) => (
                    <label key={v} className="flex cursor-pointer items-center gap-2 text-sm">
                      <input type="checkbox" className="h-4 w-4 accent-primary" checked={sel[f.id]?.has(v) ?? false} onChange={() => toggle(f.id, v)} />
                      <span className="flex-1">{v}</span><span className="text-xs text-muted">{c}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        </aside>

        <section aria-label="Results" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-navy" aria-live="polite">{visible.length} of {offers.length} {SERVICE_LABEL[service].toLowerCase()} shown</p>
            <label className="flex items-center gap-2 text-sm"><span className="text-muted">Sort by</span>
              <select className="field !w-auto py-2" value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS[service].map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}</select>
            </label>
          </div>

          {visible.length === 0 ? (
            <div className="card p-10 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sky text-primary"><SearchX /></span>
              <h3 className="mt-4 text-xl font-extrabold">No results match your filters</h3>
              <p className="mt-1 text-muted">Try widening the price range or clearing some filters.</p>
              <button className="btn btn-primary mt-5" onClick={() => { setSel({}); setMaxPrice(null); setMinRating(0); }}>Clear filters</button>
            </div>
          ) : (
            groups.map((g) => (
              <div key={g || "all"} className="mb-8 space-y-4">
                {multi && <h3 className="text-lg font-extrabold text-navy">{LEG_LABEL(g)}</h3>}
                {visible.filter((o) => !multi || (s(o, "leg") || "outbound") === g).map((o) => (
                  <OfferCard key={o.id} o={o} selected={multi ? picked[g] === o.id : undefined}
                    onSelect={multi ? () => setPicked((p) => ({ ...p, [g]: o.id })) : undefined} />
                ))}
              </div>
            ))
          )}
        </section>
      </div>

      {multi && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 p-3 backdrop-blur">
          <div className="container-x flex items-center justify-between gap-4">
            <div className="text-sm"><b className="text-navy">{groups.filter((g) => picked[g]).length}/{groups.length}</b> flights selected{allPicked && <> · <b className="text-lg text-navy">{fmt(total)}</b></>}</div>
            <button className="btn btn-primary" disabled={!allPicked} onClick={() => router.push(`/checkout?offers=${groups.map((g) => picked[g]).join(",")}`)}>Continue</button>
          </div>
        </div>
      )}
    </div>
  );
}

export { Price };
