"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Globe, Menu, X, ChevronDown, User } from "lucide-react";
import { Logo } from "./logo";
import { usePrefs } from "../prefs-context";
import { CURRENCIES } from "@/lib/currency";
import { LOCALES } from "@/lib/i18n";
import { setCurrency, setLocale } from "@/app/actions/prefs";
import { logoutAction } from "@/app/actions/auth";

type U = { name: string; role: "CUSTOMER" | "ADMIN" } | null;

export function Header({ user }: { user: U }) {
  const { t, locale, currency } = usePrefs();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [, start] = useTransition();
  const links = [
    ["/", t("nav.home")], ["/flights", t("nav.flights")], ["/hotels", t("nav.hotels")], ["/trains", t("nav.trains")], ["/buses", t("nav.buses")],
    ["/car-rentals", t("nav.cars")], ["/transfers", t("nav.transfers")], ["/holidays", t("nav.holidays")], ["/destinations", t("nav.destinations")],
    ["/activities", t("nav.experiences")], ["/about", t("nav.about")], ["/contact", t("nav.contact")],
  ] as const;

  const selectors = (
    <>
      <label className="flex items-center gap-1 text-xs">
        <span className="sr-only">Currency</span>
        <select className="cursor-pointer rounded bg-transparent py-1 pe-1 font-semibold outline-none [&>option]:text-ink" value={currency}
          onChange={(e) => start(async () => { await setCurrency(e.target.value); router.refresh(); })}>
          {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-1 text-xs">
        <Globe size={14} aria-hidden /><span className="sr-only">Language</span>
        <select className="cursor-pointer rounded bg-transparent py-1 pe-1 font-semibold outline-none [&>option]:text-ink" value={locale}
          onChange={(e) => start(async () => { await setLocale(e.target.value); router.refresh(); })}>
          {LOCALES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </select>
      </label>
    </>
  );

  const account = user ? (
    <div className="flex items-center gap-4 text-xs font-semibold">
      <Link href="/my-bookings" className="hover:underline">{t("nav.bookings")}</Link>
      <Link href="/profile" className="inline-flex items-center gap-1 hover:underline"><User size={14} aria-hidden />{user.name.split(" ")[0]}</Link>
      {user.role === "ADMIN" && <Link href="/admin" className="rounded bg-white/15 px-2 py-0.5 hover:bg-white/25">Admin</Link>}
      <form action={logoutAction}><button className="hover:underline">{t("nav.signout")}</button></form>
    </div>
  ) : (
    <div className="flex items-center gap-4 text-xs font-semibold">
      <Link href="/my-bookings" className="hover:underline">{t("nav.bookings")}</Link>
      <Link href="/login" className="hover:underline">{t("nav.signin")}</Link>
      <Link href="/register" className="rounded-full bg-white px-3 py-1 text-primary hover:bg-sky">{t("nav.register")}</Link>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 shadow-sm">
      <div className="hidden bg-navy text-white lg:block">
        <div className="container-x flex h-9 items-center justify-between">
          <div className="flex items-center gap-4">{selectors}</div>
          {account}
        </div>
      </div>
      <div className="border-b border-line bg-white/95 backdrop-blur">
        <div className="container-x flex h-16 items-center justify-between gap-4">
          <Link href="/" aria-label="Home"><Logo /></Link>
          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Main">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className="rounded-lg px-2.5 py-2 text-[13px] font-semibold text-navy transition hover:bg-sky hover:text-primary">{label}</Link>
            ))}
          </nav>
          <button className="btn btn-ghost xl:hidden" aria-expanded={open} aria-controls="drawer" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <div id="drawer" className="max-h-[80vh] overflow-y-auto border-b border-line bg-white xl:hidden">
          <nav className="container-x grid gap-1 py-3" aria-label="Mobile">
            {links.map(([href, label]) => (
              <Link key={href} href={href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-semibold text-navy hover:bg-sky">{label}</Link>
            ))}
            <div className="mt-2 flex flex-wrap items-center gap-4 rounded-xl bg-navy px-4 py-3 text-white">
              {selectors}<ChevronDown size={0} aria-hidden />
            </div>
            <div className="rounded-xl bg-navy px-4 py-3 text-white" onClick={() => setOpen(false)}>{account}</div>
          </nav>
        </div>
      )}
    </header>
  );
}
