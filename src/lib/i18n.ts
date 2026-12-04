export const LOCALES = [
  { code: "en", label: "English", dir: "ltr" },
  { code: "fr", label: "Français", dir: "ltr" },
  { code: "es", label: "Español", dir: "ltr" },
  { code: "de", label: "Deutsch", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
] as const;

export type Locale = (typeof LOCALES)[number]["code"];
export const DEFAULT_LOCALE: Locale = "en";
export const isLocale = (v: string | undefined): v is Locale => !!v && LOCALES.some((l) => l.code === v);
export const dirOf = (l: Locale) => LOCALES.find((x) => x.code === l)?.dir ?? "ltr";

const en = {
  "nav.home": "Home", "nav.flights": "Flights", "nav.hotels": "Hotels", "nav.trains": "Trains", "nav.buses": "Buses",
  "nav.cars": "Car Rentals", "nav.transfers": "Transfers", "nav.holidays": "Holidays", "nav.destinations": "Destinations",
  "nav.experiences": "Experiences", "nav.about": "About Us", "nav.contact": "Contact", "nav.signin": "Sign In",
  "nav.register": "Register", "nav.bookings": "My Bookings", "nav.signout": "Sign out", "nav.cruises": "Cruises",
  "hero.title": "Explore More. Travel Better. Experience Everything.",
  "hero.sub": "Your journey starts here. Discover flights, hotels, trains, buses, car rentals, and unforgettable travel experiences worldwide.",
  "tab.flights": "Flights", "tab.hotels": "Hotels", "tab.trains": "Trains", "tab.buses": "Buses", "tab.cars": "Cars",
  "tab.transfers": "Transfers", "tab.holidays": "Holidays", "tab.activities": "Activities",
  "field.from": "From", "field.to": "To", "field.depart": "Depart", "field.return": "Return", "field.travellers": "Travellers",
  "field.class": "Class", "field.city": "Destination", "field.checkin": "Check-in", "field.checkout": "Check-out",
  "field.rooms": "Rooms", "field.adults": "Adults", "field.children": "Children", "field.date": "Date", "field.pickup": "Pick-up",
  "field.dropoff": "Drop-off", "search": "Search", "oneway": "One way", "round": "Round trip", "multi": "Multi-city",
  "common.demo": "Demo content", "common.notconnected": "Not connected yet", "common.loading": "Loading", "common.book": "Book now",
  "common.view": "View details", "common.explore": "Explore", "common.from": "from",
} as const;

export type MsgKey = keyof typeof en;

const fr: Partial<Record<MsgKey, string>> = {
  "nav.home": "Accueil", "nav.flights": "Vols", "nav.hotels": "Hôtels", "nav.trains": "Trains", "nav.buses": "Bus",
  "nav.cars": "Location de voitures", "nav.transfers": "Transferts", "nav.holidays": "Vacances", "nav.destinations": "Destinations",
  "nav.experiences": "Expériences", "nav.about": "À propos", "nav.contact": "Contact", "nav.signin": "Connexion",
  "nav.register": "Inscription", "nav.bookings": "Mes réservations", "nav.signout": "Déconnexion", "nav.cruises": "Croisières",
  "hero.title": "Explorez plus. Voyagez mieux. Vivez tout.",
  "hero.sub": "Votre voyage commence ici. Découvrez vols, hôtels, trains, bus, locations de voitures et expériences inoubliables dans le monde entier.",
  "tab.flights": "Vols", "tab.hotels": "Hôtels", "tab.trains": "Trains", "tab.buses": "Bus", "tab.cars": "Voitures",
  "tab.transfers": "Transferts", "tab.holidays": "Vacances", "tab.activities": "Activités",
  "field.from": "De", "field.to": "Vers", "field.depart": "Départ", "field.return": "Retour", "field.travellers": "Voyageurs",
  "field.class": "Classe", "field.city": "Destination", "field.checkin": "Arrivée", "field.checkout": "Départ",
  "field.rooms": "Chambres", "field.adults": "Adultes", "field.children": "Enfants", "field.date": "Date", "field.pickup": "Prise en charge",
  "field.dropoff": "Restitution", "search": "Rechercher", "oneway": "Aller simple", "round": "Aller-retour", "multi": "Multi-destinations",
  "common.demo": "Contenu de démonstration", "common.notconnected": "Pas encore connecté", "common.loading": "Chargement", "common.book": "Réserver",
  "common.view": "Voir les détails", "common.explore": "Explorer", "common.from": "dès",
};

const es: Partial<Record<MsgKey, string>> = {
  "nav.home": "Inicio", "nav.flights": "Vuelos", "nav.hotels": "Hoteles", "nav.trains": "Trenes", "nav.buses": "Autobuses",
  "nav.cars": "Alquiler de coches", "nav.transfers": "Traslados", "nav.holidays": "Vacaciones", "nav.destinations": "Destinos",
  "nav.experiences": "Experiencias", "nav.about": "Sobre nosotros", "nav.contact": "Contacto", "nav.signin": "Iniciar sesión",
  "nav.register": "Registrarse", "nav.bookings": "Mis reservas", "nav.signout": "Cerrar sesión", "nav.cruises": "Cruceros",
  "hero.title": "Explora más. Viaja mejor. Vive todo.",
  "hero.sub": "Tu viaje empieza aquí. Descubre vuelos, hoteles, trenes, autobuses, alquiler de coches y experiencias inolvidables en todo el mundo.",
  "tab.flights": "Vuelos", "tab.hotels": "Hoteles", "tab.trains": "Trenes", "tab.buses": "Autobuses", "tab.cars": "Coches",
  "tab.transfers": "Traslados", "tab.holidays": "Vacaciones", "tab.activities": "Actividades",
  "field.from": "Origen", "field.to": "Destino", "field.depart": "Salida", "field.return": "Regreso", "field.travellers": "Viajeros",
  "field.class": "Clase", "field.city": "Destino", "field.checkin": "Entrada", "field.checkout": "Salida",
  "field.rooms": "Habitaciones", "field.adults": "Adultos", "field.children": "Niños", "field.date": "Fecha", "field.pickup": "Recogida",
  "field.dropoff": "Devolución", "search": "Buscar", "oneway": "Solo ida", "round": "Ida y vuelta", "multi": "Varias ciudades",
  "common.demo": "Contenido de demostración", "common.notconnected": "Aún no conectado", "common.loading": "Cargando", "common.book": "Reservar",
  "common.view": "Ver detalles", "common.explore": "Explorar", "common.from": "desde",
};

const de: Partial<Record<MsgKey, string>> = {
  "nav.home": "Startseite", "nav.flights": "Flüge", "nav.hotels": "Hotels", "nav.trains": "Züge", "nav.buses": "Busse",
  "nav.cars": "Mietwagen", "nav.transfers": "Transfers", "nav.holidays": "Urlaub", "nav.destinations": "Reiseziele",
  "nav.experiences": "Erlebnisse", "nav.about": "Über uns", "nav.contact": "Kontakt", "nav.signin": "Anmelden",
  "nav.register": "Registrieren", "nav.bookings": "Meine Buchungen", "nav.signout": "Abmelden", "nav.cruises": "Kreuzfahrten",
  "hero.title": "Mehr entdecken. Besser reisen. Alles erleben.",
  "hero.sub": "Ihre Reise beginnt hier. Entdecken Sie Flüge, Hotels, Züge, Busse, Mietwagen und unvergessliche Erlebnisse weltweit.",
  "tab.flights": "Flüge", "tab.hotels": "Hotels", "tab.trains": "Züge", "tab.buses": "Busse", "tab.cars": "Autos",
  "tab.transfers": "Transfers", "tab.holidays": "Urlaub", "tab.activities": "Aktivitäten",
  "field.from": "Von", "field.to": "Nach", "field.depart": "Hinflug", "field.return": "Rückflug", "field.travellers": "Reisende",
  "field.class": "Klasse", "field.city": "Reiseziel", "field.checkin": "Anreise", "field.checkout": "Abreise",
  "field.rooms": "Zimmer", "field.adults": "Erwachsene", "field.children": "Kinder", "field.date": "Datum", "field.pickup": "Abholung",
  "field.dropoff": "Rückgabe", "search": "Suchen", "oneway": "Einfach", "round": "Hin und zurück", "multi": "Mehrere Städte",
  "common.demo": "Demo-Inhalt", "common.notconnected": "Noch nicht verbunden", "common.loading": "Laden", "common.book": "Jetzt buchen",
  "common.view": "Details ansehen", "common.explore": "Entdecken", "common.from": "ab",
};

const ar: Partial<Record<MsgKey, string>> = {
  "nav.home": "الرئيسية", "nav.flights": "الرحلات الجوية", "nav.hotels": "الفنادق", "nav.trains": "القطارات", "nav.buses": "الحافلات",
  "nav.cars": "تأجير السيارات", "nav.transfers": "خدمات النقل", "nav.holidays": "العطلات", "nav.destinations": "الوجهات",
  "nav.experiences": "التجارب", "nav.about": "من نحن", "nav.contact": "اتصل بنا", "nav.signin": "تسجيل الدخول",
  "nav.register": "إنشاء حساب", "nav.bookings": "حجوزاتي", "nav.signout": "تسجيل الخروج", "nav.cruises": "الرحلات البحرية",
  "hero.title": "استكشف أكثر. سافر أفضل. عش كل التجارب.",
  "hero.sub": "رحلتك تبدأ من هنا. اكتشف الرحلات الجوية والفنادق والقطارات والحافلات وتأجير السيارات وتجارب سفر لا تُنسى حول العالم.",
  "tab.flights": "طيران", "tab.hotels": "فنادق", "tab.trains": "قطارات", "tab.buses": "حافلات", "tab.cars": "سيارات",
  "tab.transfers": "نقل", "tab.holidays": "عطلات", "tab.activities": "أنشطة",
  "field.from": "من", "field.to": "إلى", "field.depart": "المغادرة", "field.return": "العودة", "field.travellers": "المسافرون",
  "field.class": "الدرجة", "field.city": "الوجهة", "field.checkin": "تسجيل الوصول", "field.checkout": "تسجيل المغادرة",
  "field.rooms": "الغرف", "field.adults": "البالغون", "field.children": "الأطفال", "field.date": "التاريخ", "field.pickup": "الاستلام",
  "field.dropoff": "التسليم", "search": "بحث", "oneway": "ذهاب فقط", "round": "ذهاب وعودة", "multi": "وجهات متعددة",
  "common.demo": "محتوى تجريبي", "common.notconnected": "غير متصل بعد", "common.loading": "جارٍ التحميل", "common.book": "احجز الآن",
  "common.view": "عرض التفاصيل", "common.explore": "استكشف", "common.from": "من",
};

const dict: Record<Locale, Partial<Record<MsgKey, string>>> = { en, fr, es, de, ar };

export function t(locale: Locale, key: MsgKey): string {
  return dict[locale]?.[key] ?? en[key];
}

export function makeT(locale: Locale) {
  return (key: MsgKey) => t(locale, key);
}
