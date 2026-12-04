"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Bed, Bus, Car, Compass, Luggage, Plane, Plus, Search, TrainFront, X, Palmtree } from "lucide-react";
import { CountersPopover, DateInput, LocationInput, SelectInput, TextInput, TimeInput } from "./fields";
import { SEARCH_SCHEMAS } from "@/lib/providers/schemas";
import type { ServiceKey } from "@/lib/providers/types";
import { usePrefs } from "../prefs-context";
import type { MsgKey } from "@/lib/i18n";

export type PanelService = Exclude<ServiceKey, "cruises">;
const TABS: { key: PanelService; icon: typeof Plane; msg: MsgKey; href: string }[] = [
  { key: "flights", icon: Plane, msg: "tab.flights", href: "flights" },
  { key: "hotels", icon: Bed, msg: "tab.hotels", href: "hotels" },
  { key: "trains", icon: TrainFront, msg: "tab.trains", href: "trains" },
  { key: "buses", icon: Bus, msg: "tab.buses", href: "buses" },
  { key: "cars", icon: Car, msg: "tab.cars", href: "cars" },
  { key: "transfers", icon: Luggage, msg: "tab.transfers", href: "transfers" },
  { key: "holidays", icon: Palmtree, msg: "tab.holidays", href: "holidays" },
  { key: "activities", icon: Compass, msg: "tab.activities", href: "activities" },
];

const iso = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;

type V = Record<string, string>;

export function SearchPanel({ initial = "flights", onDark = false, lockTab = false }: { initial?: PanelService; onDark?: boolean; lockTab?: boolean }) {
  const { t } = usePrefs();
  const router = useRouter();
  const [tab, setTab] = useState<PanelService>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [v, setV] = useState<V>({});
  const [display, setDisplay] = useState<V>({});
  const [legs, setLegs] = useState([{ from: "", fromD: "", to: "", toD: "", date: "" }, { from: "", fromD: "", to: "", toD: "", date: "" }]);

  // Date defaults are computed on the client to avoid server/client mismatches.
  useEffect(() => {
    setV({
      trip: "oneway", date: iso(14), returnDate: iso(21), adults: "1", children: "0", infants: "0", cabin: "ECONOMY",
      checkin: iso(14), checkout: iso(17), rooms: "1", hAdults: "2", hChildren: "0",
      klass: "STANDARD", pickupDate: iso(14), pickupTime: "10:00", dropoffDate: iso(17), dropoffTime: "10:00", age: "30",
      time: "10:00", luggage: "2", tAdults: "2", nights: "7", style: "any", category: "any",
    });
    // Prefill from the URL when shown on a results page.
    if (!lockTab) return;
    const q = Object.fromEntries(new URLSearchParams(window.location.search));
    const map: Record<string, Record<string, string>> = {
      flights: { trip: "trip", from: "from", to: "to", date: "date", returnDate: "returnDate", adults: "adults", children: "children", infants: "infants", cabin: "cabin" },
      hotels: { city: "city", checkin: "checkin", checkout: "checkout", rooms: "rooms", adults: "hAdults", children: "hChildren" },
      trains: { from: "tfrom", to: "tto", date: "date", returnDate: "returnDate", adults: "adults", children: "children", klass: "klass" },
      buses: { from: "bfrom", to: "bto", date: "date", returnDate: "returnDate", adults: "adults" },
      cars: { pickup: "pickup", dropoff: "dropoff", pickupDate: "pickupDate", pickupTime: "pickupTime", dropoffDate: "dropoffDate", dropoffTime: "dropoffTime", age: "age" },
      transfers: { pickup: "xpickup", destination: "xdest", date: "date", time: "time", adults: "tAdults", luggage: "luggage" },
      holidays: { destination: "hdest", from: "date", nights: "nights", adults: "adults", children: "children", style: "style" },
      activities: { destination: "adest", date: "date", category: "category", adults: "adults" },
    };
    const next: V = {};
    for (const [param, key] of Object.entries(map[initial] ?? {})) if (q[param]) next[key] = q[param];
    if (initial === "flights" && q.returnDate && !q.trip) next.trip = "round";
    if (Object.keys(next).length) {
      setV((s) => ({ ...s, ...next }));
      setDisplay((s) => ({ ...s, ...Object.fromEntries(Object.entries(next).filter(([k]) => /^(from|to|city|tfrom|tto|bfrom|bto|pickup|dropoff|xpickup|xdest|hdest|adest)$/.test(k))) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (k: string) => (val: string) => setV((s) => ({ ...s, [k]: val }));
  const num = (k: string) => Number(v[k] ?? 0);
  const setNum = (k: string) => (n: number) => setV((s) => ({ ...s, [k]: String(n) }));
  const setLoc = (k: string) => (value: string, d: string) => { setV((s) => ({ ...s, [k]: value })); setDisplay((s) => ({ ...s, [k]: d })); };
  const swap = (a: string, b: string) => { setV((s) => ({ ...s, [a]: s[b] ?? "", [b]: s[a] ?? "" })); setDisplay((s) => ({ ...s, [a]: s[b] ?? "", [b]: s[a] ?? "" })); };

  const trip = v.trip ?? "oneway";

  function build(): Record<string, string> {
    switch (tab) {
      case "flights": {
        if (trip === "multi") {
          const ok = legs.filter((l) => l.from && l.to && l.date);
          const first = ok[0];
          return { trip, from: first?.from ?? "", to: first?.to ?? "", date: first?.date ?? "", legs: ok.map((l) => `${l.from}-${l.to}-${l.date}`).join(","), adults: v.adults, children: v.children, infants: v.infants, cabin: v.cabin };
        }
        return { trip, from: v.from ?? "", to: v.to ?? "", date: v.date, returnDate: trip === "round" ? v.returnDate : "", adults: v.adults, children: v.children, infants: v.infants, cabin: v.cabin };
      }
      case "hotels": return { city: v.city ?? "", checkin: v.checkin, checkout: v.checkout, rooms: v.rooms, adults: v.hAdults, children: v.hChildren };
      case "trains": return { from: v.tfrom ?? "", to: v.tto ?? "", date: v.date, returnDate: trip === "round" ? v.returnDate : "", adults: v.adults, children: v.children, klass: v.klass };
      case "buses": return { from: v.bfrom ?? "", to: v.bto ?? "", date: v.date, returnDate: trip === "round" ? v.returnDate : "", adults: v.adults };
      case "cars": return { pickup: v.pickup ?? "", dropoff: v.dropoff ?? "", pickupDate: v.pickupDate, pickupTime: v.pickupTime, dropoffDate: v.dropoffDate, dropoffTime: v.dropoffTime, age: v.age };
      case "transfers": return { pickup: v.xpickup ?? "", destination: v.xdest ?? "", date: v.date, time: v.time, adults: v.tAdults, luggage: v.luggage };
      case "holidays": return { destination: v.hdest ?? "", from: v.date, nights: v.nights, adults: v.adults, children: v.children, style: v.style };
      case "activities": return { destination: v.adest ?? "", date: v.date, category: v.category, adults: v.adults };
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = build();
    const parsed = SEARCH_SCHEMAS[tab].safeParse(q);
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      for (const i of parsed.error.issues) fe[String(i.path[0])] ??= i.message;
      if (tab === "flights" && trip === "multi" && !q.legs) fe.from = "Add at least one complete flight";
      setErrors(fe);
      return;
    }
    setErrors({});
    const qs = new URLSearchParams(Object.entries(q).filter(([, val]) => val !== "" && val != null) as [string, string][]);
    router.push(`/results/${tab}?${qs.toString()}`);
  }

  const paxFlight = (
    <CountersPopover label={t("field.travellers")} error={errors.adults ?? errors.infants}
      summary={`${plural(num("adults") + num("children") + num("infants"), "traveller")}`}
      rows={[
        { label: "Adults", hint: "12+ years", value: num("adults"), min: 1, max: 9, onChange: setNum("adults") },
        { label: "Children", hint: "2-11 years", value: num("children"), min: 0, max: 8, onChange: setNum("children") },
        { label: "Infants", hint: "Under 2, on lap", value: num("infants"), min: 0, max: Math.max(0, num("adults")), onChange: setNum("infants") },
      ]} />
  );

  const tripToggle = (opts: [string, string][]) => (
    <div className="mb-4 flex flex-wrap gap-1 rounded-xl bg-sky p-1 text-sm font-semibold" role="radiogroup" aria-label="Trip type">
      {opts.map(([val, label]) => (
        <button key={val} type="button" role="radio" aria-checked={trip === val} onClick={() => set("trip")(val)}
          className={`rounded-lg px-4 py-1.5 transition ${trip === val ? "bg-white text-primary shadow-sm" : "text-navy hover:text-primary"}`}>{label}</button>
      ))}
    </div>
  );

  const body = useMemo(() => null, []);
  void body;

  return (
    <div className={`rounded-3xl bg-white shadow-[var(--shadow-pop)] ${onDark ? "" : "border border-line"}`}>
      {!lockTab && (
        <div role="tablist" aria-label="Travel services" className="flex gap-1 overflow-x-auto rounded-t-3xl border-b border-line bg-white px-2 pt-2">
          {TABS.map(({ key, icon: Icon, msg }) => (
            <button key={key} role="tab" type="button" aria-selected={tab === key} onClick={() => { setTab(key); setErrors({}); }}
              className={`flex shrink-0 items-center gap-2 rounded-t-xl border-b-[3px] px-4 py-3 text-sm font-semibold transition ${tab === key ? "border-primary text-primary" : "border-transparent text-muted hover:text-navy"}`}>
              <Icon size={17} aria-hidden />{t(msg)}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={submit} noValidate className="p-5 sm:p-6" aria-label={`${tab} search`}>
        {tab === "flights" && (
          <>
            {tripToggle([["oneway", t("oneway")], ["round", t("round")], ["multi", t("multi")]])}
            {trip !== "multi" ? (
              <div className="grid gap-4 md:grid-cols-12">
                <div className="relative md:col-span-5">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <LocationInput kind="airport" label={t("field.from")} value={v.from ?? ""} display={display.from ?? ""} onChange={setLoc("from")} error={errors.from} placeholder="City or airport" />
                    <LocationInput kind="airport" label={t("field.to")} value={v.to ?? ""} display={display.to ?? ""} onChange={setLoc("to")} error={errors.to} placeholder="City or airport" />
                  </div>
                  <button type="button" onClick={() => swap("from", "to")} aria-label="Swap origin and destination"
                    className="absolute start-1/2 top-[34px] z-10 hidden h-9 w-9 -translate-x-1/2 place-items-center rounded-full border border-line bg-white text-primary shadow hover:bg-sky sm:grid rtl:translate-x-1/2"><ArrowLeftRight size={16} /></button>
                </div>
                <DateInput className="md:col-span-2" label={t("field.depart")} value={v.date ?? ""} onChange={set("date")} min={iso(0)} error={errors.date} />
                <DateInput className="md:col-span-2" label={t("field.return")} value={trip === "round" ? v.returnDate ?? "" : ""} onChange={set("returnDate")} min={v.date || iso(0)} error={errors.returnDate} disabled={trip !== "round"} />
                <div className="md:col-span-3 grid gap-4 grid-cols-2">
                  {paxFlight}
                  <SelectInput label={t("field.class")} value={v.cabin ?? "ECONOMY"} onChange={set("cabin")} options={[["ECONOMY", "Economy"], ["PREMIUM_ECONOMY", "Premium economy"], ["BUSINESS", "Business"], ["FIRST", "First"]]} />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {legs.map((l, i) => (
                  <div key={i} className="grid items-end gap-3 md:grid-cols-12">
                    <LocationInput className="md:col-span-4" kind="airport" label={`Flight ${i + 1} from`} value={l.from} display={l.fromD} onChange={(val, d) => setLegs((a) => a.map((x, j) => (j === i ? { ...x, from: val, fromD: d } : x)))} placeholder="City or airport" />
                    <LocationInput className="md:col-span-4" kind="airport" label="To" value={l.to} display={l.toD} onChange={(val, d) => setLegs((a) => a.map((x, j) => (j === i ? { ...x, to: val, toD: d } : x)))} placeholder="City or airport" />
                    <DateInput className="md:col-span-3" label={t("field.date")} value={l.date} min={iso(0)} onChange={(val) => setLegs((a) => a.map((x, j) => (j === i ? { ...x, date: val } : x)))} />
                    <div className="md:col-span-1">{legs.length > 2 && <button type="button" className="btn btn-ghost px-3" aria-label={`Remove flight ${i + 1}`} onClick={() => setLegs((a) => a.filter((_, j) => j !== i))}><X size={16} /></button>}</div>
                  </div>
                ))}
                {errors.from && <p role="alert" className="text-xs font-medium text-danger">{errors.from}</p>}
                <div className="flex flex-wrap items-end gap-4">
                  {legs.length < 4 && <button type="button" className="btn btn-outline" onClick={() => setLegs((a) => [...a, { from: a[a.length - 1].to, fromD: a[a.length - 1].toD, to: "", toD: "", date: "" }])}><Plus size={16} />Add flight</button>}
                  <div className="w-48">{paxFlight}</div>
                  <SelectInput className="w-48" label={t("field.class")} value={v.cabin ?? "ECONOMY"} onChange={set("cabin")} options={[["ECONOMY", "Economy"], ["PREMIUM_ECONOMY", "Premium economy"], ["BUSINESS", "Business"], ["FIRST", "First"]]} />
                </div>
              </div>
            )}
          </>
        )}

        {tab === "hotels" && (
          <div className="grid gap-4 md:grid-cols-12">
            <LocationInput className="md:col-span-4" kind="city" label={t("field.city")} value={v.city ?? ""} display={display.city ?? ""} onChange={setLoc("city")} error={errors.city} placeholder="City or destination" />
            <DateInput className="md:col-span-2" label={t("field.checkin")} value={v.checkin ?? ""} onChange={set("checkin")} min={iso(0)} error={errors.checkin} />
            <DateInput className="md:col-span-2" label={t("field.checkout")} value={v.checkout ?? ""} onChange={set("checkout")} min={v.checkin || iso(0)} error={errors.checkout} />
            <div className="md:col-span-4">
              <CountersPopover label="Rooms & guests" error={errors.rooms ?? errors.adults} summary={`${plural(num("rooms"), "room")}, ${plural(num("hAdults") + num("hChildren"), "guest")}`}
                rows={[
                  { label: t("field.rooms"), value: num("rooms"), min: 1, max: 5, onChange: setNum("rooms") },
                  { label: t("field.adults"), value: num("hAdults"), min: 1, max: 12, onChange: setNum("hAdults") },
                  { label: t("field.children"), hint: "0-17 years", value: num("hChildren"), min: 0, max: 8, onChange: setNum("hChildren") },
                ]} />
            </div>
          </div>
        )}

        {tab === "trains" && (
          <>
            {tripToggle([["oneway", t("oneway")], ["round", t("round")]])}
            <div className="grid gap-4 md:grid-cols-12">
              <div className="relative md:col-span-5"><div className="grid gap-4 sm:grid-cols-2">
                <LocationInput kind="station" label="Departure station" value={v.tfrom ?? ""} display={display.tfrom ?? ""} onChange={setLoc("tfrom")} error={errors.from} placeholder="Station or city" />
                <LocationInput kind="station" label="Arrival station" value={v.tto ?? ""} display={display.tto ?? ""} onChange={setLoc("tto")} error={errors.to} placeholder="Station or city" />
              </div></div>
              <DateInput className="md:col-span-2" label={t("field.depart")} value={v.date ?? ""} onChange={set("date")} min={iso(0)} error={errors.date} />
              <DateInput className="md:col-span-2" label={t("field.return")} value={trip === "round" ? v.returnDate ?? "" : ""} onChange={set("returnDate")} min={v.date || iso(0)} disabled={trip !== "round"} />
              <div className="grid grid-cols-2 gap-4 md:col-span-3">
                <CountersPopover label={t("field.travellers")} summary={plural(num("adults") + num("children"), "passenger")} rows={[
                  { label: "Adults", value: num("adults"), min: 1, max: 9, onChange: setNum("adults") },
                  { label: "Children", hint: "Under 16", value: num("children"), min: 0, max: 8, onChange: setNum("children") }]} />
                <SelectInput label="Travel class" value={v.klass ?? "STANDARD"} onChange={set("klass")} options={[["STANDARD", "Standard"], ["FIRST", "First class"], ["SLEEPER", "Sleeper"]]} />
              </div>
            </div>
          </>
        )}

        {tab === "buses" && (
          <>
            {tripToggle([["oneway", t("oneway")], ["round", t("round")]])}
            <div className="grid gap-4 md:grid-cols-12">
              <div className="md:col-span-5"><div className="grid gap-4 sm:grid-cols-2">
                <LocationInput kind="city" label="Departure city" value={v.bfrom ?? ""} display={display.bfrom ?? ""} onChange={setLoc("bfrom")} error={errors.from} placeholder="City" />
                <LocationInput kind="city" label="Destination city" value={v.bto ?? ""} display={display.bto ?? ""} onChange={setLoc("bto")} error={errors.to} placeholder="City" />
              </div></div>
              <DateInput className="md:col-span-2" label="Journey date" value={v.date ?? ""} onChange={set("date")} min={iso(0)} error={errors.date} />
              <DateInput className="md:col-span-2" label={t("field.return")} value={trip === "round" ? v.returnDate ?? "" : ""} onChange={set("returnDate")} min={v.date || iso(0)} disabled={trip !== "round"} />
              <CountersPopover className="md:col-span-3" label="Passengers" summary={plural(num("adults"), "passenger")} rows={[{ label: "Passengers", value: num("adults"), min: 1, max: 9, onChange: setNum("adults") }]} />
            </div>
          </>
        )}

        {tab === "cars" && (
          <div className="grid gap-4 md:grid-cols-12">
            <LocationInput className="md:col-span-3" kind="city" label="Pick-up location" value={v.pickup ?? ""} display={display.pickup ?? ""} onChange={setLoc("pickup")} error={errors.pickup} placeholder="City or airport" />
            <LocationInput className="md:col-span-3" kind="city" label="Drop-off (optional)" value={v.dropoff ?? ""} display={display.dropoff ?? ""} onChange={setLoc("dropoff")} placeholder="Same as pick-up" />
            <div className="grid grid-cols-2 gap-2 md:col-span-3"><DateInput label="Pick-up date" value={v.pickupDate ?? ""} onChange={set("pickupDate")} min={iso(0)} error={errors.pickupDate} /><TimeInput label="Time" value={v.pickupTime ?? "10:00"} onChange={set("pickupTime")} /></div>
            <div className="grid grid-cols-2 gap-2 md:col-span-3"><DateInput label="Drop-off date" value={v.dropoffDate ?? ""} onChange={set("dropoffDate")} min={v.pickupDate || iso(0)} error={errors.dropoffDate} /><TimeInput label="Time" value={v.dropoffTime ?? "10:00"} onChange={set("dropoffTime")} /></div>
            <TextInput className="md:col-span-2" type="number" label="Driver age" value={v.age ?? "30"} onChange={set("age")} error={errors.age} />
          </div>
        )}

        {tab === "transfers" && (
          <div className="grid gap-4 md:grid-cols-12">
            <LocationInput className="md:col-span-3" kind="city" label="Pick-up location" value={v.xpickup ?? ""} display={display.xpickup ?? ""} onChange={setLoc("xpickup")} error={errors.pickup} placeholder="Airport, hotel or address" />
            <LocationInput className="md:col-span-3" kind="city" label="Destination" value={v.xdest ?? ""} display={display.xdest ?? ""} onChange={setLoc("xdest")} error={errors.destination} placeholder="Hotel, city or address" />
            <DateInput className="md:col-span-2" label="Pick-up date" value={v.date ?? ""} onChange={set("date")} min={iso(0)} error={errors.date} />
            <TimeInput className="md:col-span-1" label="Time" value={v.time ?? "10:00"} onChange={set("time")} />
            <CountersPopover className="md:col-span-3" label="Passengers & luggage" summary={`${plural(num("tAdults"), "passenger")}, ${plural(num("luggage"), "bag")}`} rows={[
              { label: "Passengers", value: num("tAdults"), min: 1, max: 16, onChange: setNum("tAdults") },
              { label: "Luggage", hint: "Large bags", value: num("luggage"), min: 0, max: 20, onChange: setNum("luggage") }]} />
          </div>
        )}

        {tab === "holidays" && (
          <div className="grid gap-4 md:grid-cols-12">
            <LocationInput className="md:col-span-3" kind="city" label="Destination" value={v.hdest ?? ""} display={display.hdest ?? ""} onChange={setLoc("hdest")} error={errors.destination} placeholder="Where to?" />
            <DateInput className="md:col-span-2" label="Travel from" value={v.date ?? ""} onChange={set("date")} min={iso(0)} />
            <SelectInput className="md:col-span-2" label="Nights" value={v.nights ?? "7"} onChange={set("nights")} options={[3, 5, 7, 10, 14].map((n) => [String(n), `${n} nights`])} />
            <SelectInput className="md:col-span-2" label="Style" value={v.style ?? "any"} onChange={set("style")} options={[["any", "Any style"], ["family", "Family"], ["honeymoon", "Honeymoon"], ["luxury", "Luxury"], ["beach", "Beach"], ["adventure", "Adventure"], ["city", "City break"], ["all-inclusive", "All-inclusive"]]} />
            <CountersPopover className="md:col-span-3" label={t("field.travellers")} summary={plural(num("adults") + num("children"), "traveller")} rows={[
              { label: "Adults", value: num("adults"), min: 1, max: 9, onChange: setNum("adults") }, { label: "Children", value: num("children"), min: 0, max: 8, onChange: setNum("children") }]} />
          </div>
        )}

        {tab === "activities" && (
          <div className="grid gap-4 md:grid-cols-12">
            <LocationInput className="md:col-span-4" kind="city" label="Destination" value={v.adest ?? ""} display={display.adest ?? ""} onChange={setLoc("adest")} error={errors.destination} placeholder="City or attraction area" />
            <DateInput className="md:col-span-2" label={t("field.date")} value={v.date ?? ""} onChange={set("date")} min={iso(0)} />
            <SelectInput className="md:col-span-3" label="Category" value={v.category ?? "any"} onChange={set("category")} options={[["any", "All experiences"], ["city-tours", "City tours"], ["sightseeing", "Sightseeing"], ["adventure", "Adventure"], ["theme-parks", "Theme parks"], ["museums", "Museums"], ["cultural", "Cultural"], ["boat-trips", "Boat trips"], ["food", "Food experiences"], ["desert-safaris", "Desert safaris"], ["guided-tours", "Guided tours"]]} />
            <CountersPopover className="md:col-span-3" label="Guests" summary={plural(num("adults"), "guest")} rows={[{ label: "Guests", value: num("adults"), min: 1, max: 12, onChange: setNum("adults") }]} />
          </div>
        )}

        <div className="mt-5 flex justify-end">
          <button type="submit" className="btn btn-primary w-full px-10 py-3.5 text-base sm:w-auto"><Search size={18} aria-hidden />{t("search")}</button>
        </div>
      </form>
    </div>
  );
}
