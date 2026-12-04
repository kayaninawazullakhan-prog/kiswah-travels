import type { ImageKey } from "./images";

/** Editorial discovery content. No prices or availability are claimed here: results come from providers only. */

const plus = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); };

export type Card = { title: string; sub: string; img: ImageKey; href: string; tag?: string };

export function flightRoutes(): Card[] {
  const d = plus(30), r = plus(37);
  const f = (from: string, to: string, title: string, sub: string, img: ImageKey): Card => ({ title, sub, img, tag: "Route", href: `/results/flights?trip=round&from=${from}&to=${to}&date=${d}&returnDate=${r}&adults=1` });
  return [
    f("DEL", "DXB", "Delhi to Dubai", "Popular Gulf connection", "dubai"),
    f("LHR", "JFK", "London to New York", "Transatlantic classic", "newyork"),
    f("BOM", "SIN", "Mumbai to Singapore", "Gateway to South-East Asia", "singapore"),
    f("DXB", "BKK", "Dubai to Bangkok", "Street food and temples", "bangkok"),
    f("JED", "MED", "Jeddah to Madinah", "Pilgrimage route", "madinah"),
    f("LHR", "CDG", "London to Paris", "Short-haul city break", "paris"),
  ];
}

export function hotelCities(): Card[] {
  const a = plus(30), b = plus(34);
  const h = (city: string, sub: string, img: ImageKey): Card => ({ title: `Hotels in ${city}`, sub, img, tag: "Stays", href: `/results/hotels?city=${encodeURIComponent(city)}&checkin=${a}&checkout=${b}&rooms=1&adults=2&children=0` });
  return [
    h("Makkah", "Stay close to Masjid al-Haram", "makkah"), h("Madinah", "Near Al-Masjid an-Nabawi", "madinah"), h("Dubai", "City, beach and desert", "dubai"),
    h("Istanbul", "Where two continents meet", "istanbul"), h("Singapore", "Modern and effortless", "singapore"), h("Santorini", "Cliff-top island stays", "santorini"),
  ];
}

export function trainJourneys(): Card[] {
  const d = plus(30);
  const t = (from: string, to: string, title: string, sub: string, img: ImageKey): Card => ({ title, sub, img, tag: "Rail", href: `/results/trains?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${d}&adults=1` });
  return [
    t("London St Pancras", "Paris Gare du Nord", "London to Paris", "Cross-Channel rail", "paris"),
    t("Tokyo Station", "Kyoto Station", "Tokyo to Kyoto", "Japan's bullet-train corridor", "kyoto"),
    t("Makkah Haramain", "Madinah Haramain", "Makkah to Madinah", "Haramain high-speed railway", "madinah"),
    t("Zurich HB", "Zurich HB", "Swiss Alps by rail", "Mountain valleys and lakes", "swiss"),
  ];
}

export function busRoutes(): Card[] {
  const d = plus(30);
  const b = (from: string, to: string, title: string, sub: string, img: ImageKey): Card => ({ title, sub, img, tag: "Coach", href: `/results/buses?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${d}&adults=1` });
  return [
    b("Dubai", "Abu Dhabi", "Dubai to Abu Dhabi", "Frequent Gulf coach link", "dubai"),
    b("Makkah", "Madinah", "Makkah to Madinah", "Pilgrim coach route", "makkah"),
    b("Barcelona", "Paris", "Barcelona to Paris", "Overnight international coach", "barcelona"),
    b("Istanbul", "Athens", "Istanbul to Athens", "Cross-border adventure", "istanbul"),
  ];
}

export function carCategories(): Card[] {
  const a = plus(30), b = plus(33);
  const c = (title: string, sub: string, img: ImageKey): Card => ({ title, sub, img, tag: "Cars", href: `/results/cars?pickup=Dubai&pickupDate=${a}&pickupTime=10:00&dropoffDate=${b}&dropoffTime=10:00&age=30` });
  return [c("SUVs", "Space for family and bags", "carSuv"), c("Luxury", "Arrive in style", "carLuxury"), c("Electric", "Quiet and low-emission", "carElectric"), c("Vans", "Group travel made easy", "carVan"), c("Sports", "For the open road", "carSports")];
}

export function transferTypes(): Card[] {
  const d = plus(30);
  const t = (title: string, sub: string, img: ImageKey): Card => ({ title, sub, img, tag: "Transfer", href: `/results/transfers?pickup=Dubai%20Airport&destination=Dubai&date=${d}&time=10:00&adults=2&luggage=2` });
  return [t("Executive sedan", "Chauffeur-driven comfort", "carLuxury"), t("Business-class SUV", "Space for luggage", "bigSuv"), t("Standard sedan", "Simple and reliable", "sedan"), t("Group coach", "For larger parties", "coachDouble")];
}

export function holidayTypes(): Card[] {
  const h = (style: string, sub: string, img: ImageKey, dest: string): Card => ({ title: style, sub, img, tag: "Package", href: `/results/holidays?destination=${encodeURIComponent(dest)}&nights=7&adults=2&children=0&style=${encodeURIComponent(style.split(" ")[0].toLowerCase())}` });
  return [
    h("Beach holidays", "Sun, sand and clear water", "beach", "Maldives"), h("Honeymoon escapes", "Romantic island hideaways", "maldives", "Maldives"),
    h("City breaks", "Culture in a long weekend", "paris", "Paris"), h("Adventure holidays", "Trails, peaks and views", "hiking", "Swiss Alps"),
    h("Luxury escapes", "Resorts with something extra", "hotelPool", "Dubai"), h("Family holidays", "Easy for all ages", "hotelResort", "Bali"),
  ];
}

export function cruiseCards(): Card[] {
  const c = (title: string, sub: string, img: ImageKey, region: string): Card => ({ title, sub, img, tag: "Cruise", href: `/results/cruises?region=${encodeURIComponent(region)}&nights=any` });
  return [c("Mediterranean cruises", "Coastal cities and islands", "cruise", "Mediterranean"), c("Arabian Gulf cruises", "Dubai, Abu Dhabi and beyond", "island", "Arabia"), c("Caribbean cruises", "Warm seas and island ports", "beach", "Caribbean")];
}

export function attractions(): Card[] {
  const a = (title: string, sub: string, img: ImageKey, slug: string): Card => ({ title, sub, img, tag: "Landmark", href: `/destinations/${slug}` });
  return [
    a("Eiffel Tower", "Paris, France", "paris", "paris"), a("Colosseum", "Rome, Italy", "rome", "rome"), a("Pyramids of Giza", "Egypt", "egypt", "giza"),
    a("Taj Mahal", "Agra, India", "taj", "agra"), a("Burj Khalifa", "Dubai, UAE", "dubai", "dubai"), a("Parthenon", "Athens, Greece", "athens", "athens"),
  ];
}

export function seasonal(): Card[] {
  const s = (title: string, sub: string, img: ImageKey, slug: string): Card => ({ title, sub, img, tag: "Seasonal idea", href: `/destinations/${slug}` });
  return [s("Winter sun", "Maldives, Dubai and Bali are at their best from November", "maldives", "maldives"), s("Spring blossom", "Kyoto and Tokyo from late March", "kyoto", "kyoto"),
    s("Alpine summer", "Swiss valleys from June to September", "swiss", "swiss-alps"), s("Umrah season", "Plan Makkah and Madinah with enough time", "makkah", "makkah")];
}

export function inspiration(): Card[] {
  const i = (title: string, sub: string, img: ImageKey, href: string): Card => ({ title, sub, img, tag: "Inspiration", href });
  return [i("Eat your way around the world", "Food experiences and market tours", "food", "/activities"), i("Out in the mountains", "Hiking and alpine escapes", "hiking", "/destinations/swiss-alps"),
    i("Under the surface", "Diving and snorkelling spots", "diving", "/destinations/maldives"), i("Into the desert", "Dunes, stars and quiet", "desert", "/destinations/dubai")];
}
