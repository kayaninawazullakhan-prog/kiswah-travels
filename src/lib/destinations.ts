import type { ImageKey } from "./images";

export type Region = "Europe" | "Asia" | "Middle East" | "North America" | "Africa" | "Oceania";

export type DestinationSeed = {
  slug: string;
  name: string;
  country: string;
  region: Region;
  blurb: string;
  imageKey: ImageKey | "";
  gallery: ImageKey[];
  attractions: string[];
  info: { bestTime: string; currency: string; language: string; airport: string };
  related: string[];
};

// Editorial content. Practical facts are general guidance, always check entry rules before travel.
export const DESTINATIONS: DestinationSeed[] = [
  { slug: "london", name: "London", country: "United Kingdom", region: "Europe", imageKey: "london", gallery: ["london", "museum", "stationTrains"],
    blurb: "Royal palaces, world-class museums and a skyline that blends centuries.", attractions: ["Tower Bridge", "British Museum", "Buckingham Palace", "Borough Market"],
    info: { bestTime: "May to September", currency: "Pound sterling (GBP)", language: "English", airport: "LHR" }, related: ["paris", "porto"] },
  { slug: "paris", name: "Paris", country: "France", region: "Europe", imageKey: "paris", gallery: ["paris", "museum"],
    blurb: "Iconic landmarks, cafe culture and some of the finest art in the world.", attractions: ["Eiffel Tower", "Louvre Museum", "Notre-Dame area", "Montmartre"],
    info: { bestTime: "April to June, September to October", currency: "Euro (EUR)", language: "French", airport: "CDG" }, related: ["london", "rome"] },
  { slug: "rome", name: "Rome", country: "Italy", region: "Europe", imageKey: "rome", gallery: ["rome", "venice"],
    blurb: "Ancient ruins, grand piazzas and unforgettable food at every corner.", attractions: ["Colosseum", "Roman Forum", "Trevi Fountain", "Vatican Museums"],
    info: { bestTime: "April to June, September to October", currency: "Euro (EUR)", language: "Italian", airport: "FCO" }, related: ["paris", "athens"] },
  { slug: "venice", name: "Venice", country: "Italy", region: "Europe", imageKey: "venice", gallery: ["venice", "rome"],
    blurb: "A city of canals, bridges and timeless romance.", attractions: ["Grand Canal", "Rialto Bridge", "St Mark's Basilica", "Murano"],
    info: { bestTime: "April to June, September to October", currency: "Euro (EUR)", language: "Italian", airport: "VCE" }, related: ["rome", "athens"] },
  { slug: "barcelona", name: "Barcelona", country: "Spain", region: "Europe", imageKey: "barcelona", gallery: ["barcelona", "beach"],
    blurb: "Gaudi architecture, lively tapas bars and a city beach.", attractions: ["Sagrada Familia", "Park Guell", "La Rambla", "Gothic Quarter"],
    info: { bestTime: "May to June, September to October", currency: "Euro (EUR)", language: "Spanish, Catalan", airport: "BCN" }, related: ["porto", "paris"] },
  { slug: "berlin", name: "Berlin", country: "Germany", region: "Europe", imageKey: "berlin", gallery: ["berlin", "museum"],
    blurb: "History, creativity and nightlife in Germany's capital.", attractions: ["Brandenburg Gate", "Museum Island", "Reichstag dome", "East Side Gallery"],
    info: { bestTime: "May to September", currency: "Euro (EUR)", language: "German", airport: "BER" }, related: ["paris", "swiss"] },
  { slug: "swiss-alps", name: "Swiss Alps", country: "Switzerland", region: "Europe", imageKey: "swiss", gallery: ["swiss", "mountain", "scenicTrain"],
    blurb: "Alpine valleys, waterfalls and some of Europe's most scenic rail journeys.", attractions: ["Lauterbrunnen Valley", "Jungfrau region", "Interlaken", "Scenic railways"],
    info: { bestTime: "June to September, December to March for snow", currency: "Swiss franc (CHF)", language: "German, French, Italian", airport: "ZRH" }, related: ["berlin", "paris"] },
  { slug: "athens", name: "Athens", country: "Greece", region: "Europe", imageKey: "athens", gallery: ["athens", "santorini"],
    blurb: "The cradle of democracy, with ancient sites and island ferries nearby.", attractions: ["Acropolis", "Parthenon", "Plaka", "Ancient Agora"],
    info: { bestTime: "April to June, September to October", currency: "Euro (EUR)", language: "Greek", airport: "ATH" }, related: ["santorini", "rome"] },
  { slug: "santorini", name: "Santorini", country: "Greece", region: "Europe", imageKey: "santorini", gallery: ["santorini", "island"],
    blurb: "White-washed villages above a volcanic caldera and famous sunsets.", attractions: ["Oia", "Fira", "Red Beach", "Caldera boat trips"],
    info: { bestTime: "May to October", currency: "Euro (EUR)", language: "Greek", airport: "JTR" }, related: ["athens", "maldives"] },
  { slug: "porto", name: "Porto", country: "Portugal", region: "Europe", imageKey: "porto", gallery: ["porto"],
    blurb: "A colourful riverside city known for port wine and tiled facades.", attractions: ["Ribeira district", "Dom Luis I Bridge", "Port wine cellars", "Livraria Lello"],
    info: { bestTime: "May to October", currency: "Euro (EUR)", language: "Portuguese", airport: "OPO" }, related: ["barcelona", "london"] },

  { slug: "tokyo", name: "Tokyo", country: "Japan", region: "Asia", imageKey: "tokyo", gallery: ["tokyo", "kyoto"],
    blurb: "Neon-lit streets, ancient shrines and the world's best food scene.", attractions: ["Shibuya Crossing", "Senso-ji Temple", "Meiji Shrine", "Tsukiji Outer Market"],
    info: { bestTime: "March to May, October to November", currency: "Japanese yen (JPY)", language: "Japanese", airport: "HND / NRT" }, related: ["kyoto", "seoul"] },
  { slug: "kyoto", name: "Kyoto", country: "Japan", region: "Asia", imageKey: "kyoto", gallery: ["kyoto", "tokyo"],
    blurb: "Temples, tea houses and traditional streets of old Japan.", attractions: ["Fushimi Inari", "Kiyomizu-dera", "Gion district", "Arashiyama"],
    info: { bestTime: "March to May, October to November", currency: "Japanese yen (JPY)", language: "Japanese", airport: "KIX (Osaka)" }, related: ["tokyo", "seoul"] },
  { slug: "bangkok", name: "Bangkok", country: "Thailand", region: "Asia", imageKey: "bangkok", gallery: ["bangkok", "island"],
    blurb: "Street food, golden temples and buzzing night markets.", attractions: ["Grand Palace", "Wat Arun", "Chatuchak Market", "Chao Phraya river"],
    info: { bestTime: "November to February", currency: "Thai baht (THB)", language: "Thai", airport: "BKK" }, related: ["singapore", "bali"] },
  { slug: "singapore", name: "Singapore", country: "Singapore", region: "Asia", imageKey: "singapore", gallery: ["singapore", "kualaLumpur"],
    blurb: "A spotless, futuristic city-state with remarkable gardens and food.", attractions: ["Marina Bay Sands", "Gardens by the Bay", "Hawker centres", "Sentosa"],
    info: { bestTime: "February to April", currency: "Singapore dollar (SGD)", language: "English, Malay, Mandarin, Tamil", airport: "SIN" }, related: ["kuala-lumpur", "bangkok"] },
  { slug: "kuala-lumpur", name: "Kuala Lumpur", country: "Malaysia", region: "Asia", imageKey: "kualaLumpur", gallery: ["kualaLumpur"],
    blurb: "Twin towers, street food and a gateway to Malaysian rainforest and islands.", attractions: ["Petronas Twin Towers", "Batu Caves", "Jalan Alor", "KL Tower"],
    info: { bestTime: "May to July", currency: "Malaysian ringgit (MYR)", language: "Malay, English", airport: "KUL" }, related: ["singapore", "bali"] },
  { slug: "agra", name: "Agra", country: "India", region: "Asia", imageKey: "taj", gallery: ["taj"],
    blurb: "Home of the Taj Mahal, usually visited with Delhi and Jaipur.", attractions: ["Taj Mahal", "Agra Fort", "Mehtab Bagh", "Fatehpur Sikri"],
    info: { bestTime: "October to March", currency: "Indian rupee (INR)", language: "Hindi, English", airport: "DEL (Delhi) or AGR" }, related: ["dubai", "bali"] },
  { slug: "bali", name: "Bali", country: "Indonesia", region: "Asia", imageKey: "bali", gallery: ["bali", "beach", "island"],
    blurb: "Temples, rice terraces and surf beaches on the Island of the Gods.", attractions: ["Ulun Danu Beratan Temple", "Ubud", "Uluwatu", "Tegallalang rice terraces"],
    info: { bestTime: "April to October", currency: "Indonesian rupiah (IDR)", language: "Indonesian, Balinese", airport: "DPS" }, related: ["bangkok", "maldives"] },
  { slug: "seoul", name: "Seoul", country: "South Korea", region: "Asia", imageKey: "seoul", gallery: ["seoul"],
    blurb: "K-culture, palaces and incredible street food in a high-tech capital.", attractions: ["Gyeongbokgung Palace", "Myeongdong", "Bukchon Hanok Village", "N Seoul Tower"],
    info: { bestTime: "April to June, September to November", currency: "South Korean won (KRW)", language: "Korean", airport: "ICN" }, related: ["tokyo", "kyoto"] },
  { slug: "maldives", name: "Maldives", country: "Maldives", region: "Asia", imageKey: "maldives", gallery: ["maldives", "beach", "diving"],
    blurb: "Overwater villas, coral reefs and turquoise lagoons.", attractions: ["Overwater villas", "Snorkelling and diving", "Sandbank picnics", "Sunset cruises"],
    info: { bestTime: "November to April", currency: "Maldivian rufiyaa (MVR), USD widely accepted", language: "Dhivehi, English", airport: "MLE" }, related: ["bali", "dubai"] },

  { slug: "dubai", name: "Dubai", country: "United Arab Emirates", region: "Middle East", imageKey: "dubai", gallery: ["dubai", "desert"],
    blurb: "Record-breaking towers, desert safaris and world-class shopping.", attractions: ["Burj Khalifa", "Dubai Mall", "Desert safari", "Dubai Marina"],
    info: { bestTime: "November to March", currency: "UAE dirham (AED)", language: "Arabic, English", airport: "DXB" }, related: ["madinah", "istanbul"] },
  { slug: "madinah", name: "Madinah", country: "Saudi Arabia", region: "Middle East", imageKey: "madinah", gallery: ["madinah", "makkah"],
    blurb: "The city of the Prophet, home to Al-Masjid an-Nabawi and key Ziyarat sites.", attractions: ["Al-Masjid an-Nabawi", "Quba Mosque", "Mount Uhud", "Masjid al-Qiblatayn"],
    info: { bestTime: "November to February", currency: "Saudi riyal (SAR)", language: "Arabic", airport: "MED" }, related: ["makkah", "dubai"] },
  { slug: "makkah", name: "Makkah", country: "Saudi Arabia", region: "Middle East", imageKey: "makkah", gallery: ["makkah", "madinah"],
    blurb: "The holiest city in Islam and the destination for Hajj and Umrah.", attractions: ["Masjid al-Haram", "Abraj Al-Bait Clock Tower", "Jabal al-Nour", "Mina and Arafat"],
    info: { bestTime: "November to February (Hajj dates follow the Islamic calendar)", currency: "Saudi riyal (SAR)", language: "Arabic", airport: "JED (Jeddah)" }, related: ["madinah", "dubai"] },
  { slug: "doha", name: "Doha", country: "Qatar", region: "Middle East", imageKey: "", gallery: [],
    blurb: "A modern Gulf capital of museums, souqs and waterfront promenades.", attractions: ["Museum of Islamic Art", "Souq Waqif", "The Corniche", "Katara Cultural Village"],
    info: { bestTime: "November to April", currency: "Qatari riyal (QAR)", language: "Arabic, English", airport: "DOH" }, related: ["dubai", "madinah"] },
  { slug: "istanbul", name: "Istanbul", country: "Turkey", region: "Middle East", imageKey: "istanbul", gallery: ["istanbul"],
    blurb: "Where Europe meets Asia: mosques, bazaars and Bosphorus views.", attractions: ["Hagia Sophia", "Blue Mosque", "Grand Bazaar", "Bosphorus cruise"],
    info: { bestTime: "April to June, September to November", currency: "Turkish lira (TRY)", language: "Turkish", airport: "IST" }, related: ["athens", "dubai"] },

  { slug: "new-york", name: "New York", country: "United States", region: "North America", imageKey: "newyork", gallery: ["newyork"],
    blurb: "The city that never sleeps: skyline, Broadway and Central Park.", attractions: ["Times Square", "Central Park", "Statue of Liberty", "Brooklyn Bridge"],
    info: { bestTime: "April to June, September to November", currency: "US dollar (USD)", language: "English", airport: "JFK / EWR" }, related: ["toronto", "mexico"] },
  { slug: "toronto", name: "Toronto", country: "Canada", region: "North America", imageKey: "toronto", gallery: ["toronto"],
    blurb: "A diverse lakeside city and the gateway to Niagara Falls.", attractions: ["CN Tower", "Toronto Islands", "Distillery District", "Niagara Falls day trip"],
    info: { bestTime: "June to September", currency: "Canadian dollar (CAD)", language: "English, French", airport: "YYZ" }, related: ["new-york", "mexico"] },
  { slug: "mexico", name: "Mexico", country: "Mexico", region: "North America", imageKey: "mexico", gallery: ["mexico", "beach"],
    blurb: "Colourful colonial towns, ancient ruins and Caribbean and Pacific coastlines.", attractions: ["Colonial towns", "Mayan ruins", "Mexico City", "Riviera Maya"],
    info: { bestTime: "November to April", currency: "Mexican peso (MXN)", language: "Spanish", airport: "MEX" }, related: ["new-york", "toronto"] },

  { slug: "cape-town", name: "Cape Town", country: "South Africa", region: "Africa", imageKey: "capetown", gallery: ["capetown", "mountain"],
    blurb: "Table Mountain, vineyards and dramatic coastline.", attractions: ["Table Mountain", "Cape of Good Hope", "Boulders Beach penguins", "Stellenbosch wine region"],
    info: { bestTime: "November to March", currency: "South African rand (ZAR)", language: "English, Afrikaans, Xhosa", airport: "CPT" }, related: ["kenya", "marrakech"] },
  { slug: "giza", name: "Giza and Cairo", country: "Egypt", region: "Africa", imageKey: "egypt", gallery: ["egypt", "desert"],
    blurb: "The Pyramids, the Sphinx and thousands of years of history.", attractions: ["Pyramids of Giza", "Egyptian Museum", "Khan el-Khalili", "Nile cruise"],
    info: { bestTime: "October to April", currency: "Egyptian pound (EGP)", language: "Arabic", airport: "CAI" }, related: ["marrakech", "dubai"] },
  { slug: "marrakech", name: "Marrakech", country: "Morocco", region: "Africa", imageKey: "marrakech", gallery: ["marrakech", "desert"],
    blurb: "Souks, riads and views of the Atlas Mountains.", attractions: ["Jemaa el-Fnaa", "Koutoubia Mosque", "Majorelle Garden", "Atlas Mountains day trip"],
    info: { bestTime: "March to May, September to November", currency: "Moroccan dirham (MAD)", language: "Arabic, Berber, French", airport: "RAK" }, related: ["giza", "cape-town"] },
  { slug: "kenya", name: "Kenya Safari", country: "Kenya", region: "Africa", imageKey: "kenya", gallery: ["kenya"],
    blurb: "Big-five game drives and the Great Migration in the Maasai Mara.", attractions: ["Maasai Mara", "Amboseli", "Nairobi National Park", "Lake Nakuru"],
    info: { bestTime: "July to October (migration), January to February", currency: "Kenyan shilling (KES)", language: "Swahili, English", airport: "NBO" }, related: ["cape-town", "giza"] },

  { slug: "sydney", name: "Sydney", country: "Australia", region: "Oceania", imageKey: "sydney", gallery: ["sydney", "beach"],
    blurb: "Harbour views, the Opera House and famous surf beaches.", attractions: ["Sydney Opera House", "Harbour Bridge", "Bondi Beach", "Blue Mountains"],
    info: { bestTime: "September to November, March to May", currency: "Australian dollar (AUD)", language: "English", airport: "SYD" }, related: ["auckland", "bali"] },
  { slug: "auckland", name: "Auckland", country: "New Zealand", region: "Oceania", imageKey: "auckland", gallery: ["auckland", "mountain"],
    blurb: "The harbour city, with volcanic islands, beaches and the gateway to New Zealand.", attractions: ["Sky Tower", "Waiheke Island", "Rangitoto Island", "Waitomo Caves day trip"],
    info: { bestTime: "December to March", currency: "New Zealand dollar (NZD)", language: "English, Maori", airport: "AKL" }, related: ["sydney", "bali"] },
];

export const REGIONS: Region[] = ["Europe", "Asia", "Middle East", "North America", "Africa", "Oceania"];

export function findSeed(slug: string) {
  return DESTINATIONS.find((d) => d.slug === slug);
}
