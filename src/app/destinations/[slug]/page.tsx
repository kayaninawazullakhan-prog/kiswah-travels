import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Calendar, Coins, Languages, Plane, MapPin } from "lucide-react";
import { getDestination, getDestinations } from "@/lib/destinations-db";
import { AskLia } from "@/components/lia/ask-lia";
import { Photo } from "@/components/ui/photo";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const d = await getDestination((await params).slug);
  return d ? { title: `${d.name}, ${d.country}`, description: d.blurb } : { title: "Destination" };
}

export default async function Destination({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await getDestination(slug);
  if (!d) notFound();
  const all = await getDestinations();
  const related = d.related.map((s) => all.find((x) => x.slug === s)).filter((x): x is NonNullable<typeof x> => !!x);
  const facts = [[Calendar, "Best time", d.info.bestTime], [Coins, "Currency", d.info.currency], [Languages, "Language", d.info.language], [Plane, "Main airport", d.info.airport]] as const;
  return (
    <div>
      <section className="relative isolate">
        <Photo k={d.imageKey || null} label={d.name} priority sizes="100vw" className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/85 to-navy/20" aria-hidden />
        <div className="container-x flex min-h-[340px] flex-col justify-end pb-10 pt-24"><p className="text-sm font-semibold text-white/85">{d.region}</p><h1 className="text-4xl font-extrabold !text-white sm:text-5xl">{d.name}</h1><p className="mt-2 max-w-xl text-white/90">{d.blurb}</p></div>
      </section>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <section><h2 className="h2 mb-4">Top things to see</h2><ul className="grid gap-3 sm:grid-cols-2">{d.attractions.map((a) => <li key={a} className="card flex items-center gap-3 p-4"><MapPin size={18} className="text-primary" aria-hidden />{a}</li>)}</ul></section>
          {d.gallery.length > 0 && <section><h2 className="h2 mb-4">Gallery</h2><div className="grid gap-3 sm:grid-cols-3">{d.gallery.map((g) => <Photo key={g} k={g} sizes="33vw" className="aspect-[4/3] rounded-2xl" />)}</div></section>}
          {related.length > 0 && <section><h2 className="h2 mb-4">Related destinations</h2><div className="flex flex-wrap gap-3">{related.map((r) => <Link key={r.slug} href={`/destinations/${r.slug}`} className="chip">{r.name}</Link>)}</div></section>}
        </div>
        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="card p-6"><h2 className="text-lg font-extrabold">Travel facts</h2><dl className="mt-3 space-y-3">{facts.map(([I, l, v]) => <div key={l} className="flex gap-3"><I size={18} className="mt-0.5 text-primary" aria-hidden /><div><dt className="text-xs text-muted">{l}</dt><dd className="text-sm font-semibold">{v}</dd></div></div>)}</dl><p className="mt-3 text-xs text-muted">General guidance only. Confirm visa and entry rules with official sources.</p></div>
          <div className="card p-6"><h2 className="text-lg font-extrabold">Plan your trip</h2><div className="mt-3"><AskLia label="Ask LIA what to explore here" prompt={`What should I explore in ${d.name}, ${d.country}? Include current travel information.`} /></div><div className="mt-3 grid gap-2"><Link href="/flights" className="btn btn-primary">Search flights</Link><Link href="/hotels" className="btn btn-outline">Find hotels</Link><Link href="/contact" className="btn btn-outline">Ask our team</Link></div></div>
        </aside>
      </div>
    </div>
  );
}
