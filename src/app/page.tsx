import Link from "next/link";
import { ShieldCheck, Headphones, Layers, BadgeCheck } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { SearchPanel } from "@/components/search/search-panel";
import { CardGrid, ImageCard, SectionHead } from "@/components/ui/cards";
import { getPrefs } from "@/lib/prefs";
import { t } from "@/lib/i18n";
import { getDestinations } from "@/lib/destinations-db";
import { attractions, busRoutes, carCategories, cruiseCards, flightRoutes, holidayTypes, hotelCities, inspiration, seasonal, trainJourneys, transferTypes } from "@/lib/editorial";
import { demoMode } from "@/lib/env";

export default async function Home() {
  const { locale } = await getPrefs();
  const dests = (await getDestinations()).filter((d) => d.imageKey).slice(0, 8);
  return (
    <>
      <section className="relative isolate">
        <Photo k="heroPlane" priority sizes="100vw" className="absolute inset-0 -z-10 h-full w-full" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy/80 via-navy/55 to-navy/80" aria-hidden />
        <div className="container-x pb-10 pt-16 sm:pt-24">
          <p className="eyebrow text-sky/90">Flights · Hotels · Trains · Buses · Cars · Holidays · Experiences</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-extrabold leading-[1.05] text-white sm:text-6xl">{t(locale, "hero.title")}</h1>
          <p className="mt-5 max-w-2xl text-lg text-sky/90">{t(locale, "hero.sub")}</p>
          <div className="mt-10"><SearchPanel onDark /></div>
          {demoMode() && <p className="mt-4 text-sm text-sky/80">Demo mode is on: results are clearly labelled sample content until real travel providers are connected.</p>}
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="container-x grid gap-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Layers, "One platform", "Flights, stays, ground transport and experiences together."],
            [BadgeCheck, "Honest pricing", "Prices appear only when a supplier confirms them."],
            [ShieldCheck, "Secure checkout", "Card details never touch our servers."],
            [Headphones, "A real team", "Our Rayachoty office is a call away: +91 86884 56166."],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof Layers;
            return (
              <div key={title as string} className="flex gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky text-primary"><I size={20} aria-hidden /></span>
                <div><h2 className="font-display text-sm font-bold text-navy">{title as string}</h2><p className="text-sm text-muted">{text as string}</p></div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section container-x">
        <SectionHead eyebrow="Discover" title="Popular destinations" sub="From iconic capitals to island escapes. Tap any destination for attractions, travel info and ways to get there." href="/destinations" cta="All destinations" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {dests.map((d, i) => <ImageCard key={d.slug} tall={i < 2} card={{ title: d.name, sub: d.country, img: d.imageKey as never, href: `/destinations/${d.slug}`, tag: d.region }} />)}
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-x">
          <SectionHead eyebrow="Flights" title="Popular flight routes" sub="Editorial picks. Search any route to see live fares from connected airlines." href="/flights" cta="Search flights" />
          <CardGrid cards={flightRoutes()} cols={3} />
        </div>
      </section>

      <section className="section container-x">
        <SectionHead eyebrow="Stays" title="Popular places to stay" sub="Browse hotels in the destinations travellers ask us about most." href="/hotels" cta="Search hotels" />
        <CardGrid cards={hotelCities()} cols={3} />
      </section>

      <section className="section bg-white">
        <div className="container-x grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="Rail" title="Best train journeys" href="/trains" cta="Search trains" />
            <CardGrid cards={trainJourneys()} cols={2} />
          </div>
          <div>
            <SectionHead eyebrow="Coach" title="Popular bus routes" href="/buses" cta="Search buses" />
            <CardGrid cards={busRoutes()} cols={2} />
          </div>
        </div>
      </section>

      <section className="section container-x">
        <SectionHead eyebrow="On the road" title="Recommended car rentals" sub="Pick the vehicle type that suits your trip. Models and prices come from the rental supplier." href="/car-rentals" cta="Search cars" />
        <CardGrid cards={carCategories()} cols={5} />
      </section>

      <section className="section bg-navy">
        <div className="container-x">
          <div className="mb-8 max-w-2xl">
            <p className="eyebrow text-sky/80">Arrive in comfort</p>
            <h2 className="h2 !text-white">Luxury airport transfers</h2>
            <p className="mt-2 text-sky/80">Pre-booked rides with a named driver, from sedans to group coaches.</p>
          </div>
          <CardGrid cards={transferTypes()} cols={4} />
          <Link href="/transfers" className="btn btn-light mt-8">Book a transfer</Link>
        </div>
      </section>

      <section className="section container-x">
        <SectionHead eyebrow="Packages" title="Top holiday packages" sub="Flight-and-hotel combinations for every kind of traveller." href="/holidays" cta="Browse packages" />
        <CardGrid cards={holidayTypes()} cols={3} />
      </section>

      <section className="section bg-white">
        <div className="container-x">
          <SectionHead eyebrow="At sea" title="Popular cruises" href="/cruises" cta="All cruises" />
          <CardGrid cards={cruiseCards()} cols={3} />
        </div>
      </section>

      <section className="section container-x">
        <SectionHead eyebrow="Landmarks" title="Must-visit attractions" href="/destinations" cta="Explore destinations" />
        <CardGrid cards={attractions()} cols={3} />
      </section>

      <section className="section bg-sky/60">
        <div className="container-x">
          <SectionHead eyebrow="Plan ahead" title="Seasonal travel ideas" sub="Editorial inspiration for when to go. Not a price promotion: check live offers in search." />
          <CardGrid cards={seasonal()} cols={4} />
        </div>
      </section>

      <section className="section container-x">
        <SectionHead eyebrow="Get inspired" title="Travel inspiration" href="/activities" cta="Find experiences" />
        <CardGrid cards={inspiration()} cols={4} />
      </section>
    </>
  );
}
