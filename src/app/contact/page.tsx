import type { Metadata } from "next";
import { MapPin, Phone, Mail } from "lucide-react";
import { ContactForm } from "@/components/account/contact-form";
export const metadata: Metadata = { title: "Contact us" };
export default function Contact() {
  return (
    <div className="bg-canvas"><div className="container-x grid gap-8 py-12 lg:grid-cols-2">
      <div><h1 className="text-4xl font-extrabold">Contact us</h1><p className="mt-2 text-muted">Ask about a trip, a quote or an existing booking.</p>
        <ul className="mt-6 space-y-4">
          <li className="flex gap-3"><MapPin className="mt-1 text-primary" aria-hidden /><span>T Sundupalli Main Road, Opposite Muthoot Finance, Near Old Municipal Office, Ravi Hall, Rayachoty 516269</span></li>
          <li className="flex gap-3"><Phone className="text-primary" aria-hidden /><a href="tel:+918688456166" className="font-semibold">+91 86884 56166</a></li>
          <li className="flex gap-3"><Mail className="text-primary" aria-hidden /><a href="mailto:kiswahtourstravels@gmail.com" className="font-semibold">kiswahtourstravels@gmail.com</a></li>
        </ul></div>
      <div className="card p-6"><ContactForm /></div>
    </div></div>
  );
}
