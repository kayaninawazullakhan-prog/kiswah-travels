import Link from "next/link";
import type { Metadata } from "next";
import { getDestinations } from "@/lib/destinations-db";
import { REGIONS } from "@/lib/destinations";
import { Photo } from "@/components/ui/photo";

export const metadata: Metadata = { title: "Destinations", description: "Explore destinations around the world with practical travel information." };
export const revalidate = 300;

export default async function Destinations() {
  const all = await getDestinations();
  return (
    <div>
      <section className="bg-navy py-14 text-center"><div className="container-x"><h1 className="text-4xl font-extrabold !text-white">Destinations</h1><p className="mx-auto mt-2 max-w-xl text-white/85">Guides to help you decide where to go. Practical notes are general guidance; check entry rules before you travel.</p></div></section>
      {REGIONS.map((r) => {
        const list = all.filter((d) => d.region === r);
        if (!list.length) return null;
        return (
          <section key={r} className="section"><div className="container-x"><h2 className="h2 mb-6">{r}</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {list.map((d) => (
                <Link key={d.slug} href={`/destinations/${d.slug}`} className="card group overflow-hidden">
                  <Photo k={d.imageKey || null} label={d.name} sizes="(max-width:640px) 100vw, 25vw" className="aspect-[4/3] transition duration-500 group-hover:scale-[1.03]" />
                  <div className="p-4"><h3 className="font-bold text-navy">{d.name}</h3><p className="text-sm text-muted">{d.country}</p></div>
                </Link>
              ))}
            </div></div></section>
        );
      })}
    </div>
  );
}
