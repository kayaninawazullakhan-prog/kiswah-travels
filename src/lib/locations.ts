export type Location = { code: string; name: string; sub: string; country: string };

export const AIRPORTS: Location[] = [
  ["LHR", "London Heathrow", "London", "GB"], ["LGW", "London Gatwick", "London", "GB"], ["MAN", "Manchester", "Manchester", "GB"],
  ["CDG", "Paris Charles de Gaulle", "Paris", "FR"], ["FCO", "Rome Fiumicino", "Rome", "IT"], ["MXP", "Milan Malpensa", "Milan", "IT"],
  ["BCN", "Barcelona El Prat", "Barcelona", "ES"], ["MAD", "Madrid Barajas", "Madrid", "ES"], ["FRA", "Frankfurt", "Frankfurt", "DE"],
  ["BER", "Berlin Brandenburg", "Berlin", "DE"], ["ZRH", "Zurich", "Zurich", "CH"], ["ATH", "Athens", "Athens", "GR"],
  ["LIS", "Lisbon", "Lisbon", "PT"], ["OPO", "Porto", "Porto", "PT"], ["AMS", "Amsterdam Schiphol", "Amsterdam", "NL"],
  ["IST", "Istanbul Airport", "Istanbul", "TR"], ["DXB", "Dubai International", "Dubai", "AE"], ["AUH", "Abu Dhabi", "Abu Dhabi", "AE"],
  ["SHJ", "Sharjah", "Sharjah", "AE"], ["DOH", "Doha Hamad", "Doha", "QA"], ["JED", "Jeddah King Abdulaziz", "Jeddah", "SA"],
  ["MED", "Madinah Prince Mohammad", "Madinah", "SA"], ["RUH", "Riyadh King Khalid", "Riyadh", "SA"], ["MCT", "Muscat", "Muscat", "OM"],
  ["KWI", "Kuwait", "Kuwait City", "KW"], ["BAH", "Bahrain", "Manama", "BH"], ["CAI", "Cairo", "Cairo", "EG"],
  ["RAK", "Marrakech Menara", "Marrakech", "MA"], ["NBO", "Nairobi Jomo Kenyatta", "Nairobi", "KE"], ["CPT", "Cape Town", "Cape Town", "ZA"],
  ["JNB", "Johannesburg O.R. Tambo", "Johannesburg", "ZA"], ["DEL", "Delhi Indira Gandhi", "Delhi", "IN"], ["BOM", "Mumbai", "Mumbai", "IN"],
  ["BLR", "Bengaluru Kempegowda", "Bengaluru", "IN"], ["HYD", "Hyderabad Rajiv Gandhi", "Hyderabad", "IN"], ["MAA", "Chennai", "Chennai", "IN"],
  ["CCU", "Kolkata", "Kolkata", "IN"], ["COK", "Kochi", "Kochi", "IN"], ["TIR", "Tirupati", "Tirupati", "IN"], ["CDP", "Kadapa", "Kadapa", "IN"],
  ["VGA", "Vijayawada", "Vijayawada", "IN"], ["VTZ", "Visakhapatnam", "Visakhapatnam", "IN"], ["BKK", "Bangkok Suvarnabhumi", "Bangkok", "TH"],
  ["SIN", "Singapore Changi", "Singapore", "SG"], ["KUL", "Kuala Lumpur", "Kuala Lumpur", "MY"], ["DPS", "Bali Ngurah Rai", "Denpasar", "ID"],
  ["MLE", "Male Velana", "Male", "MV"], ["CMB", "Colombo", "Colombo", "LK"], ["NRT", "Tokyo Narita", "Tokyo", "JP"], ["HND", "Tokyo Haneda", "Tokyo", "JP"],
  ["KIX", "Osaka Kansai", "Osaka", "JP"], ["ICN", "Seoul Incheon", "Seoul", "KR"], ["SYD", "Sydney", "Sydney", "AU"], ["MEL", "Melbourne", "Melbourne", "AU"],
  ["AKL", "Auckland", "Auckland", "NZ"], ["JFK", "New York JFK", "New York", "US"], ["EWR", "Newark", "New York", "US"], ["LAX", "Los Angeles", "Los Angeles", "US"],
  ["YYZ", "Toronto Pearson", "Toronto", "CA"], ["MEX", "Mexico City", "Mexico City", "MX"],
].map(([code, name, sub, country]) => ({ code, name, sub, country }));

export const AIRPORT_CODES = new Set(AIRPORTS.map((a) => a.code));
export const airportCountry = (code: string) => AIRPORTS.find((a) => a.code === code)?.country;

export const CITIES: Location[] = [
  "Makkah|SA", "Madinah|SA", "Jeddah|SA", "Riyadh|SA", "Dubai|AE", "Abu Dhabi|AE", "Doha|QA", "Muscat|OM", "Istanbul|TR",
  "London|GB", "Paris|FR", "Rome|IT", "Venice|IT", "Barcelona|ES", "Berlin|DE", "Zurich|CH", "Athens|GR", "Santorini|GR", "Porto|PT",
  "Tokyo|JP", "Kyoto|JP", "Bangkok|TH", "Singapore|SG", "Kuala Lumpur|MY", "Bali|ID", "Seoul|KR", "Maldives|MV", "Agra|IN", "Delhi|IN",
  "Mumbai|IN", "Hyderabad|IN", "Bengaluru|IN", "Chennai|IN", "Tirupati|IN", "New York|US", "Toronto|CA", "Mexico City|MX",
  "Cape Town|ZA", "Cairo|EG", "Marrakech|MA", "Nairobi|KE", "Sydney|AU", "Auckland|NZ",
].map((s) => {
  const [name, country] = s.split("|");
  return { code: name, name, sub: country, country };
});

export const STATIONS: Location[] = [
  ["London St Pancras", "London", "GB"], ["Paris Gare du Nord", "Paris", "FR"], ["Rome Termini", "Rome", "IT"], ["Milan Centrale", "Milan", "IT"],
  ["Madrid Atocha", "Madrid", "ES"], ["Barcelona Sants", "Barcelona", "ES"], ["Berlin Hauptbahnhof", "Berlin", "DE"], ["Zurich HB", "Zurich", "CH"],
  ["Amsterdam Centraal", "Amsterdam", "NL"], ["Istanbul Sirkeci", "Istanbul", "TR"], ["New Delhi", "Delhi", "IN"], ["Mumbai Central", "Mumbai", "IN"],
  ["Hyderabad Deccan", "Hyderabad", "IN"], ["Chennai Central", "Chennai", "IN"], ["Tirupati", "Tirupati", "IN"], ["Tokyo Station", "Tokyo", "JP"],
  ["Kyoto Station", "Kyoto", "JP"], ["Makkah Haramain", "Makkah", "SA"], ["Madinah Haramain", "Madinah", "SA"], ["Jeddah Sulaymaniyah", "Jeddah", "SA"],
  ["Cairo Ramses", "Cairo", "EG"],
].map(([name, sub, country]) => ({ code: name, name, sub, country }));

export function searchLocations(kind: "airport" | "city" | "station", q: string, limit = 8): Location[] {
  const list = kind === "airport" ? AIRPORTS : kind === "station" ? STATIONS : CITIES;
  const s = q.trim().toLowerCase();
  if (!s) return list.slice(0, limit);
  const scored = list
    .map((l) => {
      const hay = `${l.code} ${l.name} ${l.sub}`.toLowerCase();
      const score = l.code.toLowerCase() === s ? 0 : l.name.toLowerCase().startsWith(s) ? 1 : l.sub.toLowerCase().startsWith(s) ? 2 : hay.includes(s) ? 3 : 9;
      return { l, score };
    })
    .filter((x) => x.score < 9)
    .sort((a, b) => a.score - b.score);
  return scored.slice(0, limit).map((x) => x.l);
}
