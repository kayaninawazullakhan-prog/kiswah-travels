import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy policy" };
export default function Privacy() {
  return (
    <div className="container-x max-w-3xl space-y-4 py-12 leading-relaxed">
      <h1 className="text-4xl font-extrabold">Privacy policy</h1>
      <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Draft for review: this page is a starting template and must be checked by a qualified lawyer before launch.</p>
      <h2 className="text-xl font-extrabold">What we collect</h2><p>Account details (name, email), traveller details you enter for a booking (names, dates of birth), contact details, and messages you send us.</p>
      <h2 className="text-xl font-extrabold">How we use it</h2><p>To provide quotes and bookings, share required details with the suppliers that fulfil your trip, take payment through our payment provider, and contact you about your booking.</p>
      <h2 className="text-xl font-extrabold">Payments</h2><p>Card details are entered on our payment provider&apos;s hosted page. We do not see or store them.</p>
      <h2 className="text-xl font-extrabold">Your rights</h2><p>You can ask to access, correct or delete your data by contacting kiswahtourstravels@gmail.com.</p>
      <h2 className="text-xl font-extrabold">Cookies</h2><p>We use essential cookies for sign-in, language and currency. We do not use advertising cookies.</p>
    </div>
  );
}
