import { randomUUID } from "node:crypto";
import type { ImageKey } from "../images";
import { DESTINATIONS } from "../destinations";
import { ProviderError, type Offer, type ServiceKey, type ServiceProvider, type SearchQuery } from "./types";

/**
 * DEMO provider. Generates ILLUSTRATIVE sample results so every screen can be reviewed before real
 * suppliers are connected. Everything here is fictional: names, schedules, prices, ratings.
 * Offers are flagged demo:true and bookable:false, and the UI labels them clearly.
 */

function seeded(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type Rng = () => number;
const pick = <T,>(r: Rng, a: readonly T[]): T => a[Math.floor(r() * a.length)];
const between = (r: Rng, lo: number, hi: number) => Math.round(lo + r() * (hi - lo));
const usd = (major: number) => ({ minor: Math.round(major * 100), currency: "USD" });
const pad = (n: number) => String(n).padStart(2, "0");
const addMin = (iso: string, m: number) => {
  const d = new Date(iso + "Z"); d.setUTCMinutes(d.getUTCMinutes() + m);
  return d.toISOString().slice(0, 16);
};
const nightsBetween = (a: string, b: string) => Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 864e5));

function base(service: ServiceKey, o: Omit<Offer, "id" | "service" | "providerId" | "demo" | "bookable">): Offer {
  return { id: randomUUID(), service, providerId: "demo", demo: true, bookable: false, ...o };
}

const FICTIONAL_AIRLINES = [["Skyline Air", "SA"], ["Meridian Airways", "MR"], ["Horizon Jet", "HJ"], ["Crescent Air", "CC"], ["Atlas Wings", "AW"]] as const;

function flights(q: SearchQuery, r: Rng): Offer[] {
  const international = true;
  const pax = Number(q.adults) + Number(q.children) + Number(q.infants) * 0.1;
  const mult = { ECONOMY: 1, PREMIUM_ECONOMY: 1.5, BUSINESS: 2.8, FIRST: 4.2 }[q.cabin as "ECONOMY"] ?? 1;
  const out: Offer[] = [];
  const legs: { from: string; to: string; date: string }[] = [{ from: q.from, to: q.to, date: q.date }];
  if (q.trip === "round" && q.returnDate) legs.push({ from: q.to, to: q.from, date: q.returnDate });
  legs.forEach((leg, li) => {
    for (let i = 0; i < 8; i++) {
      const [name, code] = pick(r, FICTIONAL_AIRLINES);
      const dep = `${leg.date}T${pad(between(r, 5, 22))}:${pad(pick(r, [0, 15, 30, 45]))}`;
      const dur = international ? between(r, 190, 560) : between(r, 70, 180);
      const stops = r() < 0.65 ? 0 : 1;
      const total = dur + (stops ? between(r, 70, 190) : 0);
      const fare = between(r, 220, 680) * mult * pax;
      out.push(base("flights", {
        title: `${leg.from} to ${leg.to}`, subtitle: `${name} ${code}${between(r, 100, 899)}`, imageKey: "airportPlane",
        price: usd(fare), priceUnit: `total, ${Math.ceil(pax)} traveller(s)`, refundable: r() < 0.5,
        tags: [stops ? `${stops} stop` : "Non-stop", q.cabin.replace("_", " ").toLowerCase()],
        facts: [
          { label: "Departs", value: dep.replace("T", " ") }, { label: "Arrives", value: addMin(dep, total).replace("T", " ") },
          { label: "Duration", value: `${Math.floor(total / 60)}h ${total % 60}m` },
          { label: "Baggage", value: mult > 1 ? "2 x 32 kg checked, 10 kg cabin" : "1 x 23 kg checked, 7 kg cabin" },
        ],
        data: { airline: name, airlineCode: code, from: leg.from, to: leg.to, dep, arr: addMin(dep, total), minutes: total, stops, leg: li === 0 ? "outbound" : "inbound",
          fares: ["Saver|no changes, 1 bag|0", "Flex|free changes, 1 bag|+60", "Plus|free changes, 2 bags, lounge|+140"] },
      }));
    }
  });
  return out;
}

const HOTEL_IMGS: ImageKey[] = ["hotelRoom", "hotelResort", "hotelPool"];
function hotels(q: SearchQuery, r: Rng): Offer[] {
  const nights = nightsBetween(q.checkin, q.checkout);
  const holy = /makkah|madinah|mecca|medina/i.test(q.city);
  const types = ["Hotel", "Suites", "Resort", "Residence", "Boutique Hotel", "Apartments"];
  const adj = ["Grand", "Crescent", "Palm", "Skyline", "Heritage", "Garden", "Harbour", "Pearl", "Royal", "Olive"];
  const amen = ["Free WiFi", "Breakfast", "Pool", "Gym", "Airport shuttle", "Restaurant", "Spa", "Parking", "24h reception", "Family rooms", "Prayer room", "Air conditioning"];
  const props = ["Hotel", "Resort", "Apartment", "Boutique"];
  return Array.from({ length: 10 }, (_, i) => {
    const stars = pick(r, [2, 3, 3, 4, 4, 5]);
    const perNight = { 2: 55, 3: 95, 4: 170, 5: 320 }[stars as 2] * (holy ? 1.6 : 1) * (0.8 + r() * 0.6);
    const imgs = [HOTEL_IMGS[i % 3], HOTEL_IMGS[(i + 1) % 3], HOTEL_IMGS[(i + 2) % 3]];
    const type = pick(r, types);
    const rooms = [
      `Standard Double|1 double bed|2 guests|0`, `Superior Twin|2 single beds|2 guests|${Math.round(perNight * 0.15)}`,
      `Family Room|2 double beds|4 guests|${Math.round(perNight * 0.45)}`,
    ];
    return base("hotels", {
      title: `${pick(r, adj)} ${type} (sample)`, subtitle: `${pick(r, ["City centre", "Old town", "Waterfront", "Near the main station", "Business district", "Quiet residential area"])}, ${q.city}`,
      imageKey: imgs[0], gallery: imgs, stars, rating: Math.round((6.8 + r() * 2.9) * 10) / 10, ratingCount: between(r, 120, 3200),
      price: usd(perNight * nights * Number(q.rooms)), priceUnit: `${nights} night(s), ${q.rooms} room(s)`, refundable: r() < 0.6,
      tags: [...new Set(Array.from({ length: 5 }, () => pick(r, amen)))],
      facts: [{ label: "Distance from centre", value: `${(0.3 + r() * 6).toFixed(1)} km` }, { label: "Check-in", value: "from 15:00" }, { label: "Check-out", value: "until 11:00" }],
      data: { city: q.city, property: pick(r, props), distanceKm: Math.round((0.3 + r() * 6) * 10) / 10, perNightMinor: Math.round(perNight * 100), nights, rooms, checkin: q.checkin, checkout: q.checkout },
    });
  });
}

function trains(q: SearchQuery, r: Rng): Offer[] {
  const classes = q.klass === "FIRST" ? ["First"] : q.klass === "SLEEPER" ? ["Sleeper"] : ["Standard", "Standard", "First"];
  return Array.from({ length: 8 }, () => {
    const dep = `${q.date}T${pad(between(r, 5, 21))}:${pad(pick(r, [0, 10, 25, 40, 55]))}`;
    const mins = between(r, 80, 420);
    const changes = r() < 0.7 ? 0 : between(r, 1, 2);
    const klass = pick(r, classes);
    return base("trains", {
      title: `${q.from} to ${q.to}`, subtitle: `Sample Rail ${pick(r, ["Express", "InterCity", "Regional", "High-Speed"])}`,
      imageKey: pick(r, ["stationTrains", "scenicTrain", "metro"] as const),
      price: usd(between(r, 18, 140) * (klass === "First" ? 1.7 : 1) * (Number(q.adults) + Number(q.children) * 0.5)),
      priceUnit: "total", refundable: r() < 0.4, tags: [klass, changes ? `${changes} change` : "Direct"],
      facts: [{ label: "Departs", value: dep.replace("T", " ") }, { label: "Arrives", value: addMin(dep, mins + changes * 25).replace("T", " ") },
        { label: "Duration", value: `${Math.floor((mins + changes * 25) / 60)}h ${(mins + changes * 25) % 60}m` }],
      data: { operator: "Sample Rail", dep, arr: addMin(dep, mins + changes * 25), minutes: mins + changes * 25, changes, klass, seatsLeft: between(r, 3, 80) },
    });
  });
}

function buses(q: SearchQuery, r: Rng): Offer[] {
  const types = ["AC Seater", "AC Sleeper", "Double-decker", "Executive coach"];
  const amen = ["Charging ports", "WiFi", "Blanket", "Water bottle", "Reclining seats", "Toilet"];
  return Array.from({ length: 8 }, (_, i) => {
    const dep = `${q.date}T${pad(between(r, 5, 23))}:${pad(pick(r, [0, 15, 30, 45]))}`;
    const mins = between(r, 150, 780);
    const total = 40;
    const taken: string[] = [];
    for (let n = 0; n < between(r, 6, 28); n++) taken.push(String(between(r, 1, total)));
    return base("buses", {
      title: `${q.from} to ${q.to}`, subtitle: `Sample Coaches, ${pick(r, types)}`, imageKey: i % 2 ? "coachDouble" : "coach",
      price: usd(between(r, 9, 55) * Number(q.adults)), priceUnit: `total, ${q.adults} seat(s)`, refundable: r() < 0.5,
      tags: [...new Set(Array.from({ length: 4 }, () => pick(r, amen)))],
      facts: [{ label: "Departs", value: dep.replace("T", " ") }, { label: "Arrives", value: addMin(dep, mins).replace("T", " ") },
        { label: "Boarding point", value: `${q.from} main coach station` }, { label: "Dropping point", value: `${q.to} central bus station` }],
      data: { operator: "Sample Coaches", busType: pick(r, types), dep, arr: addMin(dep, mins), minutes: mins, totalSeats: total, seatsTaken: [...new Set(taken)].join(",") },
    });
  });
}

function cars(q: SearchQuery, r: Rng): Offer[] {
  const days = Math.max(1, nightsBetween(q.pickupDate, q.dropoffDate));
  const catalog: { cat: string; model: string; img: ImageKey; perDay: number; seats: number; bags: number; fuel: string; gear: string }[] = [
    { cat: "Sedan", model: "Silver executive sedan class", img: "sedan", perDay: 58, seats: 5, bags: 3, fuel: "Petrol", gear: "Automatic" },
    { cat: "SUV", model: "Compact SUV class", img: "carSuv", perDay: 72, seats: 5, bags: 4, fuel: "Petrol", gear: "Automatic" },
    { cat: "Premium", model: "Large SUV class", img: "bigSuv", perDay: 110, seats: 7, bags: 5, fuel: "Petrol", gear: "Automatic" },
    { cat: "Luxury", model: "Luxury sedan class", img: "carLuxury", perDay: 190, seats: 4, bags: 3, fuel: "Petrol", gear: "Automatic" },
    { cat: "Electric", model: "Electric car class", img: "carElectric", perDay: 95, seats: 5, bags: 3, fuel: "Electric", gear: "Automatic" },
    { cat: "Van", model: "People carrier / van class", img: "carVan", perDay: 98, seats: 8, bags: 6, fuel: "Diesel", gear: "Manual" },
    { cat: "Sports", model: "Sports car class", img: "carSports", perDay: 420, seats: 2, bags: 1, fuel: "Petrol", gear: "Automatic" },
  ];
  return catalog.map((c) => base("cars", {
    title: c.model, subtitle: `Sample Rentals, ${c.cat}`, imageKey: c.img,
    price: usd(c.perDay * days * (0.9 + r() * 0.3) * (Number(q.age) < 25 ? 1.2 : 1)), priceUnit: `total, ${days} day(s)`, refundable: r() < 0.7,
    tags: [c.cat, c.gear, c.fuel], rating: Math.round((7 + r() * 2.6) * 10) / 10,
    facts: [{ label: "Passengers", value: String(c.seats) }, { label: "Luggage", value: `${c.bags} bags` }, { label: "Transmission", value: c.gear },
      { label: "Fuel", value: c.fuel }, { label: "Insurance", value: "Basic cover info supplied by the real provider" }],
    data: { category: c.cat, seats: c.seats, bags: c.bags, fuel: c.fuel, transmission: c.gear, days, supplier: "Sample Rentals" },
  }));
}

function transfers(q: SearchQuery, r: Rng): Offer[] {
  const veh: { name: string; img: ImageKey; seats: number; bags: number; price: number }[] = [
    { name: "Standard sedan", img: "sedan", seats: 3, bags: 2, price: 38 },
    { name: "Executive sedan", img: "carLuxury", seats: 3, bags: 3, price: 62 },
    { name: "Luxury vehicle", img: "carElectric", seats: 3, bags: 3, price: 85 },
    { name: "Business-class SUV", img: "bigSuv", seats: 6, bags: 5, price: 78 },
    { name: "Minivan", img: "carVan", seats: 7, bags: 6, price: 70 },
    { name: "Large group coach", img: "coachDouble", seats: 40, bags: 40, price: 260 },
  ];
  return veh.filter((v) => v.seats >= Number(q.adults) && v.bags >= Number(q.luggage)).map((v) => base("transfers", {
    title: v.name, subtitle: `${q.pickup} to ${q.destination}`, imageKey: v.img,
    price: usd(v.price * (0.9 + r() * 0.3)), priceUnit: "per vehicle, one way", refundable: true,
    tags: ["Meet and greet", "Flight tracking", "Free waiting time"],
    facts: [{ label: "Pick-up", value: `${q.date} ${q.time}` }, { label: "Passengers", value: `up to ${v.seats}` }, { label: "Luggage", value: `up to ${v.bags}` }],
    data: { seats: v.seats, bags: v.bags, vehicle: v.name },
  }));
}

function cruises(q: SearchQuery, r: Rng): Offer[] {
  const ships = ["Sample Voyager", "Sample Horizon", "Sample Meridian", "Sample Pearl", "Sample Aurora"];
  const ports: Record<string, string[]> = {
    Mediterranean: ["Barcelona", "Marseille", "Civitavecchia (Rome)", "Santorini", "Athens (Piraeus)"],
    Caribbean: ["Miami", "Nassau", "Cozumel", "Grand Cayman"], Arabia: ["Dubai", "Abu Dhabi", "Muscat", "Doha"],
    Asia: ["Singapore", "Phuket", "Penang", "Langkawi"], Anywhere: ["Barcelona", "Santorini", "Athens (Piraeus)", "Dubai", "Abu Dhabi"],
  };
  const key = Object.keys(ports).find((k) => q.region.toLowerCase().includes(k.toLowerCase())) ?? "Anywhere";
  return Array.from({ length: 5 }, (_, i) => {
    const nights = q.nights === "3-5" ? between(r, 3, 5) : q.nights === "6-9" ? between(r, 6, 9) : q.nights === "10+" ? between(r, 10, 14) : between(r, 4, 12);
    const route = ports[key].slice(0, Math.min(ports[key].length, 3 + (i % 2)));
    return base("cruises", {
      title: `${nights}-night ${key === "Anywhere" ? "sample" : key} cruise`, subtitle: `${ships[i]} (sample ship)`,
      imageKey: (["cruise", "island", "beach"] as const)[i % 3], price: usd(between(r, 450, 1900) * (nights / 6)), priceUnit: "per person, from",
      tags: ["Full board", "Entertainment", "Kids club"], refundable: false,
      facts: [{ label: "Departs from", value: route[0] }, { label: "Duration", value: `${nights} nights` }, { label: "Cabins", value: "Interior, Ocean view, Balcony, Suite" }],
      data: { ship: ships[i], nights, route, deck: between(r, 9, 18), guests: between(r, 1800, 4200),
        cabins: ["Interior|from 100%|2 guests", "Ocean view|+18%|2 guests", "Balcony|+40%|2-4 guests", "Suite|+120%|2-5 guests"],
        itinerary: route.map((p, d) => `Day ${d * Math.max(1, Math.floor(nights / route.length)) + 1}: ${p}`) },
    });
  });
}

function holidays(q: SearchQuery, r: Rng): Offer[] {
  const seed = DESTINATIONS.find((d) => d.name.toLowerCase() === q.destination.toLowerCase() || d.slug === q.destination.toLowerCase() || d.country.toLowerCase() === q.destination.toLowerCase());
  const styles: [string, ImageKey][] = [["Family holiday", "hotelResort"], ["Honeymoon", "maldives"], ["Luxury escape", "hotelPool"], ["Beach holiday", "beach"], ["Adventure", "hiking"], ["City break", seed?.imageKey ? (seed.imageKey as ImageKey) : "paris"], ["All-inclusive", "hotelResort"]];
  const wanted = q.style && q.style !== "any" ? styles.filter(([s]) => s.toLowerCase().includes(q.style.toLowerCase())) : styles;
  return (wanted.length ? wanted : styles).map(([style, img]) => {
    const nights = Number(q.nights);
    return base("holidays", {
      title: `${style} in ${seed?.name ?? q.destination}`, subtitle: `${nights} nights, flights and hotel (sample package)`,
      imageKey: seed?.imageKey && (style === "City break" || style === "Family holiday") ? (seed.imageKey as ImageKey) : img,
      gallery: seed ? (seed.gallery as ImageKey[]) : undefined,
      price: usd(between(r, 420, 1800) * (nights / 7) * (Number(q.adults) + Number(q.children) * 0.7)), priceUnit: `total, ${q.adults} adult(s)`, refundable: false,
      tags: ["Return flights", `${nights} nights`, "Breakfast", "Transfers"],
      facts: [{ label: "Includes", value: "Return flights, hotel, airport transfers" }, { label: "Accommodation", value: `${pick(r, [3, 4, 4, 5])}-star sample hotel` }],
      data: { style, nights, includes: ["Return economy flights", "Hotel accommodation", "Airport transfers", "Breakfast daily"] },
    });
  });
}

const ACT_IMG: Record<string, [string, ImageKey, string]> = {
  "city-tours": ["City tour", "paris", "3 hours"], sightseeing: ["Sightseeing", "athens", "4 hours"], adventure: ["Adventure day", "hiking", "6 hours"],
  "theme-parks": ["Theme park entry", "themePark", "Full day"], museums: ["Museum visit", "museum", "2 hours"], cultural: ["Cultural experience", "kyoto", "3 hours"],
  "boat-trips": ["Boat trip", "island", "4 hours"], food: ["Food experience", "food", "3 hours"], "desert-safaris": ["Desert safari", "desert", "6 hours"],
  "guided-tours": ["Guided tour", "rome", "5 hours"],
};
function activities(q: SearchQuery, r: Rng): Offer[] {
  const cats = q.category && q.category !== "any" && ACT_IMG[q.category] ? [q.category] : Object.keys(ACT_IMG);
  return cats.map((c) => {
    const [label, img, dur] = ACT_IMG[c];
    return base("activities", {
      title: `${label} in ${q.destination} (sample)`, subtitle: dur, imageKey: img,
      price: usd(between(r, 15, 140) * Number(q.adults)), priceUnit: `total, ${q.adults} guest(s)`, refundable: r() < 0.7, rating: Math.round((7.5 + r() * 2.3) * 10) / 10, ratingCount: between(r, 40, 2400),
      tags: [label, dur, "Free cancellation up to 24h"], facts: [{ label: "Duration", value: dur }, { label: "Location", value: q.destination }, { label: "Group size", value: "Up to 20" }],
      data: { category: c, durationLabel: dur, location: q.destination },
    });
  });
}

const GEN: Record<ServiceKey, (q: SearchQuery, r: Rng) => Offer[]> = { flights, hotels, trains, buses, cars, transfers, cruises, holidays, activities };

export function demoProvider(service: ServiceKey): ServiceProvider {
  const refuse = (what: string): never => { throw new ProviderError("UNSUPPORTED", `Demo content cannot be ${what}. Connect a real provider to enable this.`, 409); };
  return {
    id: "demo", label: "Demo content", service, demo: true,
    capabilities: { search: true, availability: false, pricing: false, details: true, book: false, status: false, cancel: false },
    async search(q) { return GEN[service](q, seeded(service + JSON.stringify(q))); },
    async availability() { return refuse("checked for availability"); },
    async price() { return refuse("re-priced"); },
    async details(offer) { return offer; },
    async book() { return refuse("booked"); },
    async status() { return refuse("tracked"); },
    async cancel() { return refuse("cancelled"); },
  };
}
