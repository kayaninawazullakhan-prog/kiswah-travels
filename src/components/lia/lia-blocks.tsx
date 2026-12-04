"use client";
import Link from "next/link";
import { CalendarDays, ExternalLink, MapPin, Star } from "lucide-react";
import { Price } from "../prefs-context";
import type { Block } from "@/lib/ai/tools";

const hm = (iso: string) => iso.slice(11, 16);

export function Blocks({ blocks }: { blocks: Block[] }) {
  return <div className="mt-2 space-y-3">{blocks.map((b, i) => <BlockView key={i} b={b} />)}</div>;
}

function BlockView({ b }: { b: Block }) {
  switch (b.type) {
    case "notice":
      return <p role="note" className={`rounded-xl p-3 text-xs ${b.tone === "warn" ? "bg-amber-50 text-amber-900" : "bg-sky text-navy"}`}>{b.text}</p>;
    case "offers":
      return (
        <div className="space-y-2">
          {b.demo && <p className="rounded-lg bg-amber-50 p-2 text-[11px] text-amber-900"><b>Demo content.</b> Sample results with invented prices. They cannot be booked.</p>}
          {b.offers.map((o) => (
            <div key={o.id} className="rounded-xl border border-line bg-white p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-navy">{o.title}</p>
                  {o.subtitle && <p className="truncate text-xs text-muted">{o.subtitle}</p>}
                  {o.service === "flights" && <p className="mt-1 text-xs text-ink">{hm(String(o.data.dep))} → {hm(String(o.data.arr))} · {Number(o.data.stops) ? `${o.data.stops} stop` : "Non-stop"} · {Math.floor(Number(o.data.minutes) / 60)}h {Number(o.data.minutes) % 60}m</p>}
                  {o.service !== "flights" && o.facts[0] && <p className="mt-1 text-xs text-ink">{o.facts.slice(0, 2).map((f) => f.value).join(" · ")}</p>}
                  {o.stars != null && <p className="mt-1 flex items-center gap-0.5">{Array.from({ length: o.stars }).map((_, k) => <Star key={k} size={11} className="fill-amber-400 text-amber-400" />)}</p>}
                </div>
                <div className="text-end"><p className="text-base font-extrabold text-navy"><Price money={o.price} /></p><p className="text-[10px] text-muted">{o.priceUnit}</p></div>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[10px] text-muted">{o.demo ? "Demo content" : o.providerId} · checked {new Date(b.checkedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</p>
                <div className="flex gap-1.5"><Link href={`/details/${o.id}`} className="rounded-lg border border-line px-2.5 py-1 text-xs font-semibold text-navy hover:bg-sky">Details</Link>
                  <Link href={`/checkout?offers=${o.id}`} className="rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-white hover:bg-navy">{o.bookable ? "Book" : "Request quote"}</Link></div>
              </div>
            </div>
          ))}
        </div>
      );
    case "events":
      return (
        <div className="space-y-2">
          {b.events.map((e) => (
            <a key={e.id} href={e.url} target="_blank" rel="noopener noreferrer" className="flex gap-3 rounded-xl border border-line bg-white p-2 hover:bg-sky">
              {e.image && /* eslint-disable-next-line @next/next/no-img-element */ <img src={e.image} alt="" className="h-16 w-24 shrink-0 rounded-lg object-cover" loading="lazy" />}
              <div className="min-w-0 text-xs"><p className="truncate text-sm font-bold text-navy">{e.name}</p>
                <p className="flex items-center gap-1 text-muted"><CalendarDays size={12} />{e.date ?? "Date to be announced"}{e.time ? ` ${e.time.slice(0, 5)}` : ""}</p>
                <p className="flex items-center gap-1 text-muted"><MapPin size={12} />{[e.venue, e.city].filter(Boolean).join(", ")}</p>
                <p className="text-muted">{e.priceFrom ? `From ${e.priceFrom.min} ${e.priceFrom.currency}` : "Price: see official site"} · <span className="text-primary">Official tickets <ExternalLink size={10} className="inline" /></span></p></div>
            </a>
          ))}
          <p className="text-[10px] text-muted">Source: {b.source}. Availability and prices change; confirm on the official site.</p>
        </div>
      );
    case "places":
      return <div className="space-y-2">{b.places.map((p) => <div key={p.id} className="rounded-xl border border-line bg-white p-3 text-xs"><p className="text-sm font-bold text-navy">{p.name}</p>{p.address && <p className="text-muted">{p.address}</p>}{p.rating != null && <p>★ {p.rating} ({p.ratingCount})</p>}{p.mapsUrl && <a href={p.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-primary">Open in Google Maps</a>}<p className="mt-1 text-[10px] text-muted">Source: Google Maps Platform</p></div>)}</div>;
    case "sources":
      return <div className="rounded-xl bg-sky p-3 text-xs"><p className="font-bold text-navy">Sources (retrieved {new Date(b.sources[0].retrievedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })})</p><ul className="mt-1 space-y-1">{b.sources.slice(0, 6).map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline">{s.name}</a></li>)}</ul><p className="mt-1 text-[10px] text-muted">Researched web information. Not confirmed availability or prices.</p></div>;
    case "compare":
      return (
        <div className="rounded-xl border border-line bg-white p-3 text-xs">
          <ul className="mb-2 space-y-0.5 font-semibold text-navy">{b.summary.map((s) => <li key={s}>{s}</li>)}</ul>
          <div className="overflow-x-auto"><table className="w-full"><tbody>{b.rows.map((r) => <tr key={r.id} className="border-t border-line"><td className="py-1.5 pe-2 font-semibold">{r.title}</td><td className="py-1.5 text-end font-bold">{r.price}</td></tr>)}</tbody></table></div>
        </div>
      );
    case "itinerary":
      return (
        <div className="rounded-xl border border-line bg-white p-3 text-xs">
          <p className="text-sm font-bold text-navy">{b.destination}: day-by-day outline</p>
          <ol className="mt-2 space-y-2">{b.days.map((d) => <li key={d.day}><p className="font-semibold text-primary">Day {d.day}: {d.title}</p><ul className="ms-4 list-disc text-ink">{d.items.map((x) => <li key={x}>{x}</li>)}</ul></li>)}</ol>
          <div className="mt-3 rounded-lg bg-sky p-2"><p className="font-semibold text-navy">{b.estimate.label}</p><ul className="mt-1 text-muted">{b.estimate.lines.map((l) => <li key={l}>{l}</li>)}</ul></div>
          <p className="mt-2 text-[10px] text-muted">Source: Kiswah destination guide (editorial). Separate items are not a confirmed package.</p>
        </div>
      );
  }
}
