import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Photo } from "./photo";
import type { Card } from "@/lib/editorial";

export function SectionHead({ eyebrow, title, sub, href, cta }: { eyebrow?: string; title: string; sub?: string; href?: string; cta?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="h2">{title}</h2>
        {sub && <p className="mt-2 text-muted">{sub}</p>}
      </div>
      {href && <Link href={href} className="btn btn-outline">{cta ?? "See all"}<ArrowRight size={16} aria-hidden className="rtl:rotate-180" /></Link>}
    </div>
  );
}

export function ImageCard({ card, tall = false, priority = false }: { card: Card; tall?: boolean; priority?: boolean }) {
  return (
    <Link href={card.href} className="group relative block overflow-hidden rounded-[var(--radius-card)] shadow-[var(--shadow-card)] focus-visible:outline-offset-4">
      <Photo k={card.img} priority={priority} sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 22vw"
        className={`${tall ? "aspect-[3/4]" : "aspect-[4/3]"} transition duration-500 group-hover:scale-[1.04]`} />
      <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/10 to-transparent" aria-hidden />
      {card.tag && <span className="absolute start-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">{card.tag}</span>}
      <div className="absolute inset-x-0 bottom-0 p-4 text-white">
        <h3 className="text-lg font-bold text-white">{card.title}</h3>
        <p className="mt-0.5 text-sm text-white/85">{card.sub}</p>
      </div>
    </Link>
  );
}

export function CardGrid({ cards, cols = 3, tall = false }: { cards: Card[]; cols?: 2 | 3 | 4 | 5 | 6; tall?: boolean }) {
  const c = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4", 5: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5", 6: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6" }[cols];
  return <div className={`grid gap-5 ${c}`}>{cards.map((x) => <ImageCard key={x.title} card={x} tall={tall} />)}</div>;
}
