import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { Price } from "@/components/prefs-context";
import type { Offer } from "@/lib/providers/types";

export const metadata: Metadata = { title: "My bookings", robots: { index: false } };
export const dynamic = "force-dynamic";
const LABEL: Record<string, [string, string]> = {
  REQUESTED: ["Quote requested", "bg-sky text-primary"], PENDING_PAYMENT: ["Awaiting payment", "bg-amber-50 text-amber-800"], PAID: ["Paid, confirming", "bg-sky text-primary"],
  CONFIRMED: ["Confirmed", "bg-green-50 text-success"], FAILED_NEEDS_ACTION: ["Needs attention", "bg-amber-50 text-amber-800"], CANCELLED: ["Cancelled", "bg-red-50 text-danger"], REFUNDED: ["Refunded", "bg-sky text-muted"], DRAFT: ["Draft", "bg-sky text-muted"],
};

export default async function MyBookings() {
  const user = await requireUser("/my-bookings");
  const rows = await prisma.booking.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 100 });
  return (
    <div className="bg-canvas"><div className="container-x max-w-4xl py-10">
      <div className="mb-6 flex items-center justify-between"><h1 className="text-3xl font-extrabold">My bookings</h1><Link href="/profile" className="btn btn-outline">Profile</Link></div>
      {rows.length === 0 ? <div className="card p-10 text-center"><p className="text-muted">You have no bookings yet.</p><Link href="/" className="btn btn-primary mt-4">Start searching</Link></div> : (
        <ul className="space-y-4">{rows.map((b) => {
          const offers = b.offer as unknown as Offer[]; const [t, tone] = LABEL[b.status];
          return <li key={b.id} className="card flex flex-wrap items-center justify-between gap-4 p-5">
            <div><p className="text-xs font-semibold text-muted">{b.ref} · {b.createdAt.toLocaleDateString("en-GB")}</p><p className="font-bold text-navy">{offers.map((o) => o.title).join(" + ")}</p><span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${tone}`}>{t}</span></div>
            <div className="text-end">{b.amountMinor > 0 && <p className="text-lg font-extrabold"><Price money={{ minor: b.amountMinor, currency: b.currency }} /></p>}
              <Link href={b.status === "PENDING_PAYMENT" ? `/payment/${b.ref}` : `/confirmation/${b.ref}`} className="text-sm font-semibold text-primary hover:underline">{b.status === "PENDING_PAYMENT" ? "Pay now" : "View"}</Link></div>
          </li>;
        })}</ul>)}
    </div></div>
  );
}
