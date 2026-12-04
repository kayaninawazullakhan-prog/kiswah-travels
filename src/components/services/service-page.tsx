import Link from "next/link";
import { ShieldCheck, Headphones, BadgeCheck } from "lucide-react";
import { Photo } from "../ui/photo";
import { CardGrid, SectionHead } from "../ui/cards";
import { SearchPanel, type PanelService } from "../search/search-panel";
import { CruiseSearch } from "../search/cruise-search";
import type { Card } from "@/lib/editorial";
import type { ImageKey } from "@/lib/images";

export type ServiceContent = {
  service: PanelService | "cruises";
  title: string;
  lead: string;
  hero: ImageKey;
  sections: { eyebrow: string; title: string; sub?: string; cards: Card[]; cols?: 3 | 4 }[];
  faqs: [string, string][];
};

export function ServicePage({ c }: { c: ServiceContent }) {
  return (
    <>
      <section className="relative isolate">
        <Photo k={c.hero} priority sizes="100vw" className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/80 via-navy/55 to-navy/80" aria-hidden />
        <div className="container-x py-14 sm:py-20">
          <h1 className="max-w-3xl text-4xl font-extrabold !text-white sm:text-5xl">{c.title}</h1>
          <p className="mt-3 max-w-2xl text-lg text-white/90">{c.lead}</p>
          <div className="mt-8">{c.service === "cruises" ? <CruiseSearch /> : <SearchPanel initial={c.service} onDark lockTab />}</div>
        </div>
      </section>
      <div className="container-x grid gap-4 py-8 sm:grid-cols-3">
        {[[ShieldCheck, "Secure checkout", "Payments run through a PCI-compliant gateway."], [BadgeCheck, "Honest availability", "We only show prices a connected supplier confirms."], [Headphones, "Human support", "Call or message our Rayachoty team."]].map(([I, t, d]) => {
          const Icon = I as typeof ShieldCheck;
          return <div key={t as string} className="flex gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky text-primary"><Icon size={20} aria-hidden /></span><div><p className="font-bold text-navy">{t as string}</p><p className="text-sm text-muted">{d as string}</p></div></div>;
        })}
      </div>
      {c.sections.map((s) => (
        <section key={s.title} className="section"><div className="container-x"><SectionHead eyebrow={s.eyebrow} title={s.title} sub={s.sub} /><CardGrid cards={s.cards} cols={s.cols ?? 4} /></div></section>
      ))}
      <section className="section bg-canvas">
        <div className="container-x max-w-3xl">
          <SectionHead title="Frequently asked questions" />
          <div className="space-y-3">
            {c.faqs.map(([q, a]) => (
              <details key={q} className="card group p-5"><summary className="cursor-pointer list-none font-bold text-navy">{q}</summary><p className="mt-2 text-muted">{a}</p></details>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-muted">Need something we do not list? <Link href="/contact" className="font-semibold text-primary hover:underline">Ask our team</Link>.</p>
        </div>
      </section>
    </>
  );
}
