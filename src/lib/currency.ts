export const CURRENCIES = [
  { code: "GBP", name: "British pound" }, { code: "EUR", name: "Euro" }, { code: "USD", name: "US dollar" },
  { code: "AED", name: "UAE dirham" }, { code: "INR", name: "Indian rupee" }, { code: "SAR", name: "Saudi riyal" },
  { code: "QAR", name: "Qatari riyal" }, { code: "AUD", name: "Australian dollar" }, { code: "CAD", name: "Canadian dollar" },
  { code: "CHF", name: "Swiss franc" }, { code: "JPY", name: "Japanese yen" }, { code: "SGD", name: "Singapore dollar" },
  { code: "TRY", name: "Turkish lira" }, { code: "ZAR", name: "South African rand" },
] as const;

export type CurrencyCode = (typeof CURRENCIES)[number]["code"];
export const CURRENCY_CODES: string[] = CURRENCIES.map((c) => c.code);
export const DEFAULT_CURRENCY: CurrencyCode = "USD";

export type Money = { minor: number; currency: string };

// Indicative fallback rates (1 USD = x). Used ONLY if the live feed is unreachable; the UI flags this.
const FALLBACK: Record<string, number> = {
  USD: 1, GBP: 0.78, EUR: 0.92, AED: 3.6725, INR: 85, SAR: 3.75, QAR: 3.64, AUD: 1.52, CAD: 1.37,
  CHF: 0.87, JPY: 150, SGD: 1.33, TRY: 38, ZAR: 18.5,
};

export type Rates = { base: "USD"; rates: Record<string, number>; live: boolean; fetchedAt: string };

let memo: { at: number; value: Rates } | null = null;

/** Live exchange rates (server-side, cached 6h). Public ECB-backed feed, no API key. */
export async function getRates(): Promise<Rates> {
  if (memo && Date.now() - memo.at < 6 * 3600_000) return memo.value;
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", { signal: AbortSignal.timeout(4000), next: { revalidate: 21600 } });
    if (!res.ok) throw new Error(String(res.status));
    const json = (await res.json()) as { result?: string; rates?: Record<string, number> };
    if (json.result !== "success" || !json.rates) throw new Error("bad payload");
    const rates: Record<string, number> = {};
    for (const c of CURRENCY_CODES) if (typeof json.rates[c] === "number") rates[c] = json.rates[c];
    rates.USD = 1;
    memo = { at: Date.now(), value: { base: "USD", rates: { ...FALLBACK, ...rates }, live: true, fetchedAt: new Date().toISOString() } };
  } catch {
    memo = { at: Date.now() - 5 * 3600_000, value: { base: "USD", rates: FALLBACK, live: false, fetchedAt: new Date().toISOString() } };
  }
  return memo.value;
}

export function digits(currency: string, locale = "en"): number {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
  } catch {
    return 2;
  }
}

/** Convert a money amount to another currency using rates (1 USD = x). */
export function convert(m: Money, to: string, rates: Rates): Money {
  if (m.currency === to) return m;
  const from = rates.rates[m.currency];
  const target = rates.rates[to];
  if (!from || !target) return m; // unknown currency: keep original rather than guess
  const major = m.minor / 10 ** digits(m.currency);
  const converted = (major / from) * target;
  return { minor: Math.round(converted * 10 ** digits(to)), currency: to };
}

export function formatMoney(m: Money, locale = "en"): string {
  const major = m.minor / 10 ** digits(m.currency, locale);
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency: m.currency, maximumFractionDigits: major >= 1000 ? 0 : undefined }).format(major);
  } catch {
    return `${major.toFixed(2)} ${m.currency}`;
  }
}
