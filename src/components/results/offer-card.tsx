"use client";
import Link from "next/link";
import { Bed, Briefcase, Clock, Fuel, Luggage, Settings2, Star, Users } from "lucide-react";
import { Photo } from "../ui/photo";
import { Price } from "../prefs-context";
import type { Offer } from "@/lib/providers/types";

const hm = (iso: string) => iso.slice(11, 16);
const dur = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
const num = (o: Offer, k: string) => Number(o.data[k] ?? 0);
const str = (o: Offer, k: string) => String(o.data[k] ?? "");

function Provenance({ o }: { o: Offer }) {
  const at = typeof o.data.checkedAt === "string" ? new Date(o.data.checkedAt) : null;
  return (
    <p className="mt-2 text-[11px] text-muted">
      Supplier: {o.demo ? "Demo content" : o.providerId}
      {at && !isNaN(+at) && <> · price checked {at.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</>}
      {!o.demo && o.bookable && <> · re-verified before payment</>}
    </p>
  );
}

export function DemoBadge() {
  return <span className="badge-demo" title="Illustrative sample content. It cannot be booked.">Demo content</span>;
}

function Score({ rating, count }: { rating?: number; count?: number }) {
  if (rating == null) return null;
  const label = rating >= 9 ? "Exceptional" : rating >= 8 ? "Very good" : rating >= 7 ? "Good" : "Pleasant";
  return (
    <div className="flex items-center gap-2 text-xs">
      <span className="rounded-lg rounded-es-none bg-primary px-2 py-1 text-sm font-bold text-white">{rating.toFixed(1)}</span>
      <span><b className="text-navy">{label}</b>{count != null && <span className="block text-muted">{count.toLocaleString()} reviews</span>}</span>
    </div>
  );
}

function Actions({ o, selected, onSelect, selectLabel, detailsLabel = "View details" }: { o: Offer; selected?: boolean; onSelect?: () => void; selectLabel?: string; detailsLabel?: string }) {
  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <div className="text-end">
        <div className="text-2xl font-extrabold text-navy"><Price money={o.price} /></div>
        <div className="text-xs text-muted">{o.priceUnit}</div>
      </div>
      <div className="flex gap-2">
        <Link href={`/details/${o.id}`} className="btn btn-outline px-4 py-2.5">{detailsLabel}</Link>
        {onSelect ? (
          <button type="button" className={`btn px-4 py-2.5 ${selected ? "bg-success text-white" : "btn-primary"}`} onClick={onSelect}>{selected ? "Selected ✓" : selectLabel ?? "Select"}</button>
        ) : (
          <Link href={`/checkout?offers=${o.id}`} className="btn btn-primary px-4 py-2.5">{o.bookable ? "Book now" : "Request quote"}</Link>
        )}
      </div>
    </div>
  );
}

function Timeline({ o, depKey = "dep", arrKey = "arr", from, to, minutesKey = "minutes", extra }: { o: Offer; depKey?: string; arrKey?: string; from: string; to: string; minutesKey?: string; extra: string }) {
  return (
    <div className="grid grid-cols-[auto_1fr_auto] items-center gap-4 text-center">
      <div><div className="text-xl font-extrabold text-navy">{hm(str(o, depKey))}</div><div className="text-xs font-semibold text-muted">{from}</div></div>
      <div>
        <div className="text-xs text-muted">{dur(num(o, minutesKey))}</div>
        <div className="relative my-1 h-px bg-line"><span className="absolute -top-1 start-0 h-2 w-2 rounded-full bg-primary" /><span className="absolute -top-1 end-0 h-2 w-2 rounded-full bg-primary" /></div>
        <div className="text-xs font-semibold text-primary">{extra}</div>
      </div>
      <div><div className="text-xl font-extrabold text-navy">{hm(str(o, arrKey))}</div><div className="text-xs font-semibold text-muted">{to}</div></div>
    </div>
  );
}

function Logo({ o }: { o: Offer }) {
  const code = str(o, "airlineCode");
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-sky font-display text-sm font-extrabold text-primary" aria-hidden>{code || str(o, "operator").slice(0, 2).toUpperCase()}</span>
      <div><div className="text-sm font-bold text-navy">{str(o, "airline") || str(o, "operator")}</div><div className="text-xs text-muted">{o.subtitle?.split(" ").slice(-1)[0]}</div></div>
    </div>
  );
}

export function OfferCard({ o, selected, onSelect, selectLabel }: { o: Offer; selected?: boolean; onSelect?: () => void; selectLabel?: string }) {
  const frame = `card p-4 transition sm:p-5 ${selected ? "ring-2 ring-primary" : "hover:border-secondary/50"}`;

  if (o.service === "flights") {
    return (
      <article className={frame}>
        <div className="grid items-center gap-5 lg:grid-cols-[180px_1fr_auto]">
          <div className="space-y-2"><Logo o={o} />{o.demo && <DemoBadge />}</div>
          <div>
            <Timeline o={o} from={str(o, "from")} to={str(o, "to")} extra={num(o, "stops") ? `${num(o, "stops")} stop` : "Non-stop"} />
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1"><Luggage size={13} />{o.facts.find((f) => f.label === "Baggage")?.value}</span>
              <span>{o.refundable ? "Refundable" : "Non-refundable"}</span>
              <span>{str(o, "dep").slice(0, 10)}</span>
            </div>
            <Provenance o={o} />
          </div>
          <Actions o={o} selected={selected} onSelect={onSelect} selectLabel={selectLabel} />
        </div>
      </article>
    );
  }

  if (o.service === "trains" || o.service === "buses") {
    return (
      <article className={frame}>
        <div className="grid items-center gap-5 lg:grid-cols-[180px_1fr_auto]">
          <div className="space-y-2"><Logo o={o} />{o.demo && <DemoBadge />}<div className="flex flex-wrap gap-1">{o.tags.slice(0, 2).map((t) => <span key={t} className="chip">{t}</span>)}</div></div>
          <div>
            <Timeline o={o} from={o.service === "trains" ? o.title.split(" to ")[0] : o.facts.find((f) => f.label === "Boarding point")?.value ?? ""} to={o.service === "trains" ? o.title.split(" to ")[1] : o.facts.find((f) => f.label === "Dropping point")?.value ?? ""}
              extra={o.service === "trains" ? (num(o, "changes") ? `${num(o, "changes")} change` : "Direct") : str(o, "busType")} />
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
              {o.service === "trains" ? <span>{num(o, "seatsLeft")} seats left in {str(o, "klass")}</span> : <span>{num(o, "totalSeats") - str(o, "seatsTaken").split(",").length} seats available</span>}
              <span>{o.refundable ? "Refundable" : "Non-refundable"}</span>
              {o.service === "buses" && <span>{o.tags.join(" · ")}</span>}
            </div>
          </div>
          <Actions o={o} selected={selected} onSelect={onSelect} selectLabel={selectLabel} detailsLabel={o.service === "buses" ? "Choose seats" : "View details"} />
        </div>
      </article>
    );
  }

  // Photo-led layout: hotels, cars, transfers, cruises, holidays, activities
  return (
    <article className={`${frame} overflow-hidden !p-0`}>
      <div className="grid gap-0 md:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr]">
        <div className="relative">
          <Photo k={o.imageKey} src={o.imageUrl} sizes="(max-width: 768px) 100vw, 300px" className="h-52 w-full md:h-full" />
          {o.demo && <span className="absolute start-3 top-3"><DemoBadge /></span>}
        </div>
        <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[1fr_auto]">
          <div className="space-y-2.5">
            <h3 className="text-lg font-extrabold leading-snug text-navy">{o.title}</h3>
            {o.subtitle && <p className="text-sm text-muted">{o.subtitle}</p>}
            <div className="flex flex-wrap items-center gap-3">
              {o.stars != null && <span className="inline-flex" aria-label={`${o.stars} stars`}>{Array.from({ length: o.stars }).map((_, i) => <Star key={i} size={14} className="fill-amber-400 text-amber-400" />)}</span>}
              <Score rating={o.rating} count={o.ratingCount} />
            </div>
            {o.service === "hotels" && <p className="flex items-center gap-1.5 text-xs text-muted"><Bed size={13} />{str(o, "property")} · {num(o, "distanceKm")} km from centre</p>}
            {o.service === "cars" && (
              <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                <li className="inline-flex items-center gap-1"><Users size={13} />{num(o, "seats")} seats</li><li className="inline-flex items-center gap-1"><Briefcase size={13} />{num(o, "bags")} bags</li>
                <li className="inline-flex items-center gap-1"><Settings2 size={13} />{str(o, "transmission")}</li><li className="inline-flex items-center gap-1"><Fuel size={13} />{str(o, "fuel")}</li>
              </ul>
            )}
            {o.service === "transfers" && <ul className="flex flex-wrap gap-x-4 text-xs text-muted"><li className="inline-flex items-center gap-1"><Users size={13} />up to {num(o, "seats")}</li><li className="inline-flex items-center gap-1"><Luggage size={13} />up to {num(o, "bags")} bags</li></ul>}
            {(o.service === "activities" || o.service === "cruises") && <p className="flex items-center gap-1.5 text-xs text-muted"><Clock size={13} />{o.facts.find((f) => f.label === "Duration")?.value ?? o.subtitle}</p>}
            <div className="flex flex-wrap gap-1.5">{o.tags.slice(0, 5).map((t) => <span key={t} className="chip">{t}</span>)}</div>
            {o.refundable && <p className="text-xs font-semibold text-success">Free cancellation available</p>}
            <Provenance o={o} />
          </div>
          <Actions o={o} selected={selected} onSelect={onSelect} selectLabel={selectLabel} detailsLabel={o.service === "hotels" ? "View hotel" : "View details"} />
        </div>
      </div>
    </article>
  );
}

export function OfferSkeleton() {
  return (
    <div className="card grid gap-4 p-5 md:grid-cols-[260px_1fr]" aria-hidden>
      <div className="skeleton h-40" />
      <div className="space-y-3"><div className="skeleton h-5 w-2/3" /><div className="skeleton h-4 w-1/3" /><div className="skeleton h-4 w-1/2" /><div className="skeleton h-10 w-40" /></div>
    </div>
  );
}
