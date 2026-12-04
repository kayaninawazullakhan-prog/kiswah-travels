"use client";
import { createContext, useContext, useMemo } from "react";
import { convert, formatMoney, type Money, type Rates } from "@/lib/currency";
import { makeT, type Locale, type MsgKey } from "@/lib/i18n";

type Ctx = { locale: Locale; currency: string; rates: Rates; t: (k: MsgKey) => string; price: (m: Money) => string };
const PrefsCtx = createContext<Ctx | null>(null);

export function PrefsProvider({ locale, currency, rates, children }: { locale: Locale; currency: string; rates: Rates; children: React.ReactNode }) {
  const value = useMemo<Ctx>(
    () => ({ locale, currency, rates, t: makeT(locale), price: (m) => formatMoney(convert(m, currency, rates), locale) }),
    [locale, currency, rates],
  );
  return <PrefsCtx.Provider value={value}>{children}</PrefsCtx.Provider>;
}

export function usePrefs() {
  const c = useContext(PrefsCtx);
  if (!c) throw new Error("usePrefs must be used inside PrefsProvider");
  return c;
}

/** Shows an amount in the visitor's selected currency, converted with live rates. */
export function Price({ money, className }: { money: Money; className?: string }) {
  const { price, currency, rates } = usePrefs();
  const converted = money.currency !== currency;
  return (
    <span className={className} title={converted ? `Converted from ${formatMoney(money)} at ${rates.live ? "live" : "indicative"} rates` : undefined}>
      {price(money)}
    </span>
  );
}
