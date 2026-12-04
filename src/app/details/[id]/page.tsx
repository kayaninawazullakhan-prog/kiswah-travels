import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, Info } from "lucide-react";
import { loadOffer } from "@/lib/providers/registry";
import { SERVICE_LABEL } from "@/lib/providers/types";
import { Photo } from "@/components/ui/photo";
import { Price } from "@/components/prefs-context";
import { AskLia } from "@/components/lia/ask-lia";
import { BackLink } from "@/components/ui/back-link";
import { DemoBadge } from "@/components/results/offer-card";

const ID = /^[0-9a-f-]{36}$/i;
export const metadata: Metadata = { title: "Details", robots: { index: false } };

export default async function DetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = ID.test(id) ? await loadOffer(id) : null;
  if (!o) {
    return (
      <div className="container-x py-20 text-center">
        <h1 className="text-3xl font-extrabold">This offer has expired</h1>
        <p className="mx-auto mt-2 max-w-md text-muted">Prices and availability change, so offers are only kept for a short time. Please run your search again.</p>
        <Link href="/" className="btn btn-primary mt-6">Back to search</Link>
      </div>
    );
  }
  const gallery = o.gallery?.length ? o.gallery : o.imageKey ? [o.imageKey] : [];
  const total = Number(o.data.totalSeats ?? 0);
  const taken = new Set(String(o.data.seatsTaken ?? "").split(",").filter(Boolean));
  void notFound;

  return (
    <div className="bg-canvas">
      <div className="container-x py-8">
        <BackLink />
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-8">
            <header>
              <div className="flex flex-wrap items-center gap-2"><span className="chip">{SERVICE_LABEL[o.service]}</span>{o.demo && <DemoBadge />}</div>
              <h1 className="mt-2 text-3xl font-extrabold text-navy sm:text-4xl">{o.title}</h1><div className="mt-3"><AskLia label="Ask LIA to explain this option" prompt={`Explain this option and its restrictions: ${o.title} ${o.subtitle ?? ""}`} /></div>
              {o.subtitle && <p className="mt-1 text-muted">{o.subtitle}</p>}
            </header>
            {gallery.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-3">
                <Photo k={gallery[0]} priority sizes="(max-width:640px) 100vw, 66vw" className="h-64 rounded-2xl sm:col-span-2 sm:h-96" />
                <div className="grid gap-3">{gallery.slice(1, 3).map((g) => <Photo key={g} k={g} sizes="33vw" className="h-40 rounded-2xl sm:h-[11.5rem]" />)}</div>
              </div>
            )}
            <section className="card p-6">
              <h2 className="text-xl font-extrabold">Key facts</h2>
              <dl className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {o.facts.map((f) => <div key={f.label} className="flex justify-between gap-4 border-b border-line pb-2 text-sm"><dt className="text-muted">{f.label}</dt><dd className="text-end font-semibold text-navy">{f.value}</dd></div>)}
              </dl>
            </section>
            {o.tags.length > 0 && (
              <section className="card p-6">
                <h2 className="text-xl font-extrabold">Included and features</h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">{o.tags.map((t) => <li key={t} className="flex items-center gap-2 text-sm"><Check size={16} className="text-success" aria-hidden />{t}</li>)}</ul>
              </section>
            )}
            {o.service === "buses" && total > 0 && (
              <section className="card p-6">
                <h2 className="text-xl font-extrabold">Seat map</h2>
                <p className="text-sm text-muted">Seats reported as taken are greyed out. You can state a seat preference when you request your booking.</p>
                <div className="mt-4 grid max-w-xs grid-cols-5 gap-2" role="img" aria-label={`${total - taken.size} of ${total} seats free`}>
                  {Array.from({ length: total }).map((_, i) => {
                    const n = String(i + 1);
                    return <span key={n} className={`grid h-9 place-items-center rounded-lg text-xs font-semibold ${taken.has(n) ? "bg-line text-muted line-through" : "bg-sky text-primary"} ${i % 4 === 1 ? "me-4" : ""}`}>{n}</span>;
                  })}
                </div>
              </section>
            )}
            <p className="flex gap-2 text-xs text-muted"><Info size={14} className="mt-0.5 shrink-0" aria-hidden />Provider: {o.demo ? "Demo content (no real supplier)" : o.providerId}. {o.refundable ? "Free cancellation is available under the supplier's terms." : "This fare or rate is non-refundable."}</p>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="card p-6">
              <p className="text-sm text-muted">{o.priceUnit}</p>
              <p className="text-4xl font-extrabold text-navy"><Price money={o.price} /></p>
              {o.demo && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">Sample content with an invented price. It cannot be booked, but you can ask our team for a real quote.</p>}
              <Link href={`/checkout?offers=${o.id}`} className="btn btn-primary mt-5 w-full">{o.bookable ? "Book now" : "Request a quote"}</Link>
              <a href="tel:+918688456166" className="btn btn-outline mt-3 w-full">Call +91 86884 56166</a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
