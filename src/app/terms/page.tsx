import type { Metadata } from "next";
export const metadata: Metadata = { title: "Terms and conditions" };
export default function Terms() {
  return (
    <div className="container-x max-w-3xl space-y-4 py-12 leading-relaxed">
      <h1 className="text-4xl font-extrabold">Terms and conditions</h1>
      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Draft for review: this page is a starting template and must be checked by a qualified lawyer before launch.</p>
      <h2 className="text-xl font-extrabold">Bookings</h2><p>A booking is confirmed only when you receive a confirmation after payment is verified and the supplier accepts it. Quote requests are not bookings.</p>
      <h2 className="text-xl font-extrabold">Prices and availability</h2><p>Prices come from our suppliers and may change until payment. Where no supplier is connected, results are illustrative samples and cannot be purchased.</p>
      <h2 className="text-xl font-extrabold">Changes and cancellations</h2><p>Supplier rules apply and are shown before you pay.</p>
      <h2 className="text-xl font-extrabold">Liability</h2><p>Services are provided by third-party suppliers. Our liability is limited as permitted by law.</p>
      <h2 className="text-xl font-extrabold">Contact</h2><p>Kiswah Tours &amp; Travels, Rayachoty 516269. kiswahtourstravels@gmail.com. +91 86884 56166.</p>
    </div>
  );
}
