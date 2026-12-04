import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/ui/photo";
export const metadata: Metadata = { title: "About Kiswah Tours & Travels" };
export default function About() {
  return (
    <div>
      <section className="relative isolate"><Photo k="heroPlane" priority sizes="100vw" className="absolute inset-0 -z-10 h-full w-full" /><div className="absolute inset-0 -z-10 bg-navy/70" aria-hidden /><div className="container-x py-20"><h1 className="text-4xl font-extrabold !text-white">About Kiswah Tours &amp; Travels</h1><p className="mt-3 max-w-2xl text-lg text-white/90">A local Rayachoty team helping families and groups travel with confidence.</p></div></section>
      <div className="container-x max-w-3xl space-y-6 py-12 text-lg leading-relaxed text-ink">
        <p>Kiswah Tours &amp; Travels is a travel agency based in Rayachoty, Andhra Pradesh. We help you plan and book flights, hotels, trains, buses, car rentals, transfers, holidays and activities, and we are only a phone call away when plans change.</p>
        <p>This website brings those services together in one place. Prices and availability appear only when a supplier is connected and can confirm them. When they are not, we say so plainly and our team can still arrange your trip personally.</p>
        <div className="card p-6 text-base"><h2 className="text-xl font-extrabold">Visit or contact us</h2><p className="mt-2">T Sundupalli Main Road, Opposite Muthoot Finance, Near Old Municipal Office, Ravi Hall, Rayachoty 516269</p><p className="mt-1">Phone: <a className="font-semibold text-primary" href="tel:+918688456166">+91 86884 56166</a> · Email: <a className="font-semibold text-primary" href="mailto:kiswahtourstravels@gmail.com">kiswahtourstravels@gmail.com</a></p><Link href="/contact" className="btn btn-primary mt-4">Send us a message</Link></div>
      </div>
    </div>
  );
}
