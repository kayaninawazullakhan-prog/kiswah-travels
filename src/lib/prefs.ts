import "server-only";
import { cookies } from "next/headers";
import { CURRENCY_CODES, DEFAULT_CURRENCY } from "./currency";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./i18n";

export async function getPrefs(): Promise<{ locale: Locale; currency: string }> {
  const jar = await cookies();
  const l = jar.get("locale")?.value;
  const c = jar.get("currency")?.value;
  return {
    locale: isLocale(l) ? l : DEFAULT_LOCALE,
    currency: c && CURRENCY_CODES.includes(c) ? c : DEFAULT_CURRENCY,
  };
}
