import Link from "next/link";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { loadOffer } from "@/lib/providers/registry";
import { getUser } from "@/lib/auth";
import { AskLia } from "@/components/lia/ask-lia";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Price } from "@/components/prefs-context";
import { DemoBadge } from "@/components/results/offer-card";
import { SERVICE_LABEL, type Offer } from "@/lib/providers/types";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function Checkout({ searchParams }: { searchParams: Promise<{ offers?: string }> }) {
  const { offers: raw = "" } = await searchParams;
  const ids = raw.split(",").filter((x) => /^[0-9a-f-]{36}$/i.test(x)).slice(0, 6);
  const offers = (await Promise.all(ids.map((id) => loadOffer(id)))).filter(Boolean) as Offer[];
  if (!ids.length || offers.length !== ids.length) {
    return <div className="container-x py-20 text-center"><h1 className="text-3xl font-extrabold">Your selection has expired</h1><p className="mt-2 text-muted">Prices change quickly, so selections are only held briefly. Please search again.</p><Link href="/" className="btn btn-primary mt-6">Start a new search</Link></div>;
  }
  const user = await getUser();
  const quote = !offers.every((o) => o.bookable && !o.demo);
  const sum = { minor: offers.reduce((s, o) => s + o.price.minor, 0), currency: offers[0].price.currency };
  const types = offers[0].data.paxTypes as string[] | undefined;
  const pax = types ? types.length : Math.max(1, Number(offers[0].data.adults ?? offers[0].data.hAdults ?? 1) || 1);
  return (
    <div className="bg-canvas"><div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_360px]">
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-extrabold">{quote ? "Request a quote" : "Checkout"}</h1><AskLia label="Ask LIA to explain your travel options" prompt="Please explain the options I have selected, and what the restrictions are." /></div>
        {quote && <p className="mb-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{offers.some((o) => o.demo) ? "This item is demo content, so it has no real price and cannot be bought. Send us your details and our team will find a real option and contact you." : "This item is not available for instant booking. Send your details and our team will confirm availability and price."} No payment is taken now.</p>}
        <CheckoutForm offerIds={ids.join(",")} quote={quote} defaultPax={Math.min(pax, 9)} user={user} />
      </div>
      <aside className="lg:sticky lg:top-28 lg:self-start"><div className="card p-6">
        <h2 className="text-lg font-extrabold">Your selection</h2>
        <ul className="mt-4 space-y-4">{offers.map((o) => <li key={o.id} className="border-b border-line pb-4 last:border-0"><p className="text-xs font-semibold uppercase text-primary">{SERVICE_LABEL[o.service]}</p><p className="font-bold text-navy">{o.title}</p>{o.subtitle && <p className="text-sm text-muted">{o.subtitle}</p>}{o.demo && <div className="mt-1"><DemoBadge /></div>}{!quote && <p className="mt-1 text-sm font-semibold"><Price money={o.price} /></p>}</li>)}</ul>
        {quote ? <p className="mt-2 text-sm text-muted">Price: confirmed by our team after your request.</p> : <div className="flex justify-between border-t border-line pt-4 text-lg font-extrabold"><span>Total</span><Price money={sum} /></div>}
        <p className="mt-4 flex gap-2 text-xs text-muted"><ShieldCheck size={16} className="shrink-0 text-success" aria-hidden />Card details are entered on the payment provider&apos;s hosted page. We never see or store them.</p>
      </div></aside>
    </div></div>
  );
}
