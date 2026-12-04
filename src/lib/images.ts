// Verified photo catalogue. Every ID below was checked to load AND to show the labelled subject.
// Source: Unsplash (free licence, attribution optional). Images are served through a custom loader
// (see src/lib/image-loader.ts) so next/image can request exactly the width it needs.

const U = "https://images.unsplash.com/photo-";

type Img = { id: string; alt: string };

export const IMAGES = {
  // Hero & generic travel
  heroPlane: { id: "1436491865332-7a61a109cc05", alt: "Aircraft wing above clouds at sunrise" },
  landing: { id: "1556388158-158ea5ccacbd", alt: "Passenger aircraft landing at an airport with mountains behind" },
  airportPlane: { id: "1529074963764-98f45c47344b", alt: "Passenger jet in flight against a blue sky" },
  beach: { id: "1507525428034-b723cf961d3e", alt: "Tropical beach at sunset with gentle waves" },
  mountain: { id: "1506905925346-21bda4d32df4", alt: "Snow-capped mountains above a sea of clouds at dawn" },

  // Destinations
  paris: { id: "1502602898657-3e91760cbb34", alt: "Eiffel Tower in Paris at dusk" },
  london: { id: "1513635269975-59663e0ac1ad", alt: "Tower Bridge and the River Thames in London" },
  venice: { id: "1523906834658-6e24ef2386f9", alt: "Rialto Bridge over the Grand Canal in Venice" },
  rome: { id: "1552832230-c0197dd311b5", alt: "The Colosseum in Rome at sunset" },
  tokyo: { id: "1540959733332-eab4deabeeaf", alt: "Busy neon-lit crossing in Tokyo" },
  kyoto: { id: "1493976040374-85c8e12f0c0e", alt: "Traditional street and pagoda in Kyoto" },
  bangkok: { id: "1508009603885-50cf7c579365", alt: "Tuk-tuks on a neon-lit street in Bangkok" },
  singapore: { id: "1525625293386-3f8f99389edd", alt: "Marina Bay Sands and waterfront in Singapore" },
  dubai: { id: "1512453979798-5ea266f8880c", alt: "Dubai skyline with Burj Khalifa at sunrise" },
  istanbul: { id: "1524231757912-21f4fe3a7200", alt: "Galata Tower above the rooftops of Istanbul" },
  newyork: { id: "1496442226666-8d4d0e62e6e9", alt: "Times Square in New York City at sunset" },
  sydney: { id: "1506973035872-a4ec16b8e8d9", alt: "Sydney Harbour and the Opera House from the water" },
  santorini: { id: "1570077188670-e3a8d69ac5ff", alt: "White-washed buildings on the cliffs of Santorini" },
  barcelona: { id: "1583422409516-2895a77efded", alt: "Aerial view of the Barcelona street grid" },
  swiss: { id: "1530122037265-a5f1f91d3b99", alt: "Alpine village and waterfall in the Lauterbrunnen valley, Switzerland" },
  maldives: { id: "1514282401047-d79a71a590e8", alt: "Overwater villas in a turquoise Maldivian lagoon" },
  bali: { id: "1537996194471-e657df975ab4", alt: "Pagoda-style temple beside a lake in Bali" },
  egypt: { id: "1539650116574-8efeb43e2750", alt: "The Pyramids of Giza in the desert" },
  marrakech: { id: "1597212618440-806262de4f6b", alt: "Koutoubia Mosque with the Atlas Mountains behind, Marrakech" },
  capetown: { id: "1580060839134-75a5edca2e99", alt: "Aerial view of Cape Town and Table Mountain" },
  auckland: { id: "1507699622108-4be3abd695ad", alt: "Auckland skyline and Sky Tower reflected in the harbour" },
  taj: { id: "1564507592333-c60657eea523", alt: "The Taj Mahal and reflecting pool in Agra, India" },
  seoul: { id: "1517154421773-0529f29ea451", alt: "Neon signs on a busy street in Seoul" },
  kualaLumpur: { id: "1596422846543-75c6fc197f07", alt: "Petronas Twin Towers in Kuala Lumpur at dusk" },
  toronto: { id: "1517935706615-2717063c2225", alt: "Aerial view of Toronto waterfront at golden hour" },
  mexico: { id: "1518105779142-d975f22f1b0a", alt: "Colourful colonial street in Mexico" },
  kenya: { id: "1516426122078-c23e76319801", alt: "Safari vehicle on the savanna at sunset in Kenya" },
  madinah: { id: "1591604129939-f1efa4d9f7fa", alt: "Al-Masjid an-Nabawi and its green dome in Madinah" },
  makkah: { id: "1565552645632-d725f8bfc19a", alt: "Makkah Royal Clock Tower and minarets under a blue sky" },
  porto: { id: "1555881400-74d7acaacd8b", alt: "Colourful riverfront buildings and boats in Porto, Portugal" },
  berlin: { id: "1560969184-10fe8719e047", alt: "Brandenburg Gate in Berlin" },
  athens: { id: "1555993539-1732b0258235", alt: "The Parthenon on the Acropolis in Athens" },

  // Hotels
  hotelRoom: { id: "1631049307264-da0ec9d70304", alt: "Bright hotel bedroom with a double bed and window" },
  hotelResort: { id: "1566073771259-6a8506099945", alt: "Resort hotel with wooden terrace and sun loungers by the pool" },
  hotelPool: { id: "1571896349842-33c89424de2d", alt: "Hotel swimming pool and lobby lit at dusk" },

  // Trains & buses
  stationTrains: { id: "1532105956626-9569c03602f6", alt: "Passenger trains at platforms in a large railway station" },
  scenicTrain: { id: "1527684651001-731c474bbb5a", alt: "Steam train crossing a stone viaduct in the mountains" },
  metro: { id: "1515165562839-978bbcf18277", alt: "Train arriving at an underground station platform" },
  coach: { id: "1544620347-c4fd4a3d5957", alt: "Intercity coach parked at dusk with mountains behind" },
  coachDouble: { id: "1570125909232-eb263c188f7e", alt: "Modern double-decker intercity coach" },

  // Cars & transfers
  carSuv: { id: "1519641471654-76ce0107ad1b", alt: "White SUV parked on a mountain road" },
  carLuxury: { id: "1503376780353-7e6692767b70", alt: "Black luxury sedan driving on a highway" },
  carElectric: { id: "1560958089-b8a1929cea89", alt: "White electric car on a coastal road" },
  carVan: { id: "1464219789935-c2d9d9aba644", alt: "Yellow classic van parked at the roadside" },
  carSports: { id: "1544636331-e26879cd4d9b", alt: "Silver sports car front view at night" },
  sedan: { id: "1555215695-3004980ad54e", alt: "Silver executive sedan driving on a city road" },
  bigSuv: { id: "1533473359331-0135ef1b58bf", alt: "Large white SUV on a desert road" },

  // Cruises & activities
  cruise: { id: "1548574505-5e239809ee19", alt: "Cruise ships docked in a turquoise port" },
  island: { id: "1559128010-7c1ad6e1b6a5", alt: "Green island rising from clear turquoise sea" },
  diving: { id: "1544551763-46a013bb70d5", alt: "Scuba diver swimming beside a shoal of fish" },
  food: { id: "1555939594-58d7cb561ad1", alt: "Grilled meats and sauces on a sharing platter" },
  fineDining: { id: "1414235077428-338989a2e8c0", alt: "Plated fine dining dish on a restaurant table" },
  themePark: { id: "1513889961551-628c1e5e2ee9", alt: "Colourful carousel at a theme park" },
  hiking: { id: "1551632811-561732d1e306", alt: "Hikers on a mountain trail with snowy peaks" },
  desert: { id: "1547234935-80c7145ec969", alt: "Red sandstone desert landscape" },
  museum: { id: "1566127444979-b3d2b654e3d7", alt: "Glass pyramid and palace of the Louvre museum in Paris" },
} satisfies Record<string, Img>;

export type ImageKey = keyof typeof IMAGES;

export function isImageKey(k: string | null | undefined): k is ImageKey {
  return !!k && k in IMAGES;
}

export function imageBase(key: ImageKey) {
  return `${U}${IMAGES[key].id}`;
}
export function imageAlt(key: ImageKey) {
  return IMAGES[key].alt;
}
