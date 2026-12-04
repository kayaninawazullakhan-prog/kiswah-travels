import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./logo";

const cols: [string, [string, string][]][] = [
  ["Travel", [["Flights", "/flights"], ["Hotels", "/hotels"], ["Trains", "/trains"], ["Buses", "/buses"], ["Car rentals", "/car-rentals"], ["Airport transfers", "/transfers"]]],
  ["Discover", [["Holiday packages", "/holidays"], ["Cruises", "/cruises"], ["Tours & activities", "/activities"], ["Destinations", "/destinations"]]],
  ["Company", [["About us", "/about"], ["Contact", "/contact"], ["Privacy policy", "/privacy"], ["Terms & conditions", "/terms"], ["My bookings", "/my-bookings"]]],
];

export function Footer() {
  return (
    <footer className="mt-20 bg-navy text-sky">
      <div className="container-x grid gap-10 py-14 md:grid-cols-5">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-sky/80">
            One place to discover and book flights, hotels, trains, buses, cars, transfers, cruises, holidays and experiences, with a real team behind every journey.
          </p>
          <ul className="mt-5 space-y-2 text-sm">
            <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0" aria-hidden />T Sundupalli Main Road, Opposite Muthoot Finance, Near Old Municipal Office, Ravi Hall, Rayachoty 516269</li>
            <li className="flex gap-2"><Phone size={16} className="shrink-0" aria-hidden /><a href="tel:+918688456166" className="hover:underline">+91 86884 56166</a></li>
            <li className="flex gap-2"><Mail size={16} className="shrink-0" aria-hidden /><a href="mailto:kiswahtourstravels@gmail.com" className="hover:underline">kiswahtourstravels@gmail.com</a></li>
          </ul>
        </div>
        {cols.map(([title, items]) => (
          <div key={title}>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-white">{title}</h3>
            <ul className="space-y-2 text-sm">
              {items.map(([label, href]) => <li key={href}><Link href={href} className="text-sky/80 hover:text-white hover:underline">{label}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-sky/60">
        © {new Date().getFullYear()} Kiswah Tours &amp; Travels. Photography via Unsplash. Prices and availability are shown only where a supplier is connected.
      </div>
    </footer>
  );
}
