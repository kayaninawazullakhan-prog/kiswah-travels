import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, AlertTriangle, XCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import { Price } from "@/components/prefs-context";
import type { Offer } from "@/lib/providers/types";

export const metadata: Metadata = { title: "Booking status", robots: { index: false } };
export const dynamic = "force-dynamic";

const VIEW: Record<string, { icon: typeof Clock; tone: string; title: string; text: string }> = {
  REQUESTED: { icon: Clock, tone: "text-primary bg-sky", title: "Quote request received", text: "Our team will review it and contact you with real options and prices. Nothing has been booked and no payment was taken." },
  PENDING_PAYMENT: { icon: Clock, tone: "text-amber-700 bg-amber-50", title: "Waiting for payment", text: "Your booking is not confirmed yet. It is confirmed only after payment is verified." },
  PAID: { icon: Clock, tone: "text-primary bg-sky", title: "Payment received", text: "We are confirming with the supplier. You will be emailed as soon as it is done." },
  CONFIRMED: { icon: CheckCircle2, tone: "text-success bg-green-50", title: "Booking confirmed", text: "Your booking is confirmed by the supplier." },
  FAILED_NEEDS_ACTION: { icon: AlertTriangle, tone: "text-amber-700 bg-amber-50", title: "We need to take action", text: "Something needs our attention. Our team will contact you shortly. If you were charged and cannot be booked you will be refunded." },
  CANCELLED: { icon: XCircle, tone: "text-danger bg-red-50", title: "Cancelled", text: "This booking was cancelled." },
  REFUNDED: { icon: XCircle, tone: "text-muted bg-sky", title: "Refunded", text: "This booking was refunded." },
  DRAFT: { icon: Clock, tone: "text-muted bg-sky", title: "Draft", text: "This booking has not been submitted." },
};

export default async function Confirmation({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  if (!/^KT-[A-Z0-9]{8}$/.test(ref)) notFound();
  const b = await prisma.booking.findUnique({ where: { ref } });
  if (!b) notFound();
  const v = VIEW[b.status];
  const Icon = v.icon;
  const offers = b.offer as unknown as Offer[];
  return (
    <div className="container-x max-w-2xl py-14">
      <div className="card p-8 text-center">
        <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${v.tone}`}><Icon size={30} aria-hidden /></span>
        <h1 className="mt-4 text-3xl font-extrabold">{v.title}</h1>
        <p className="mx-auto mt-2 max-w-md text-muted">{v.text}</p>
        <p className="mt-4 text-sm">Reference <b className="rounded-lg bg-sky px-2 py-1 text-primary">{ref}</b></p>
        <ul className="mt-6 space-y-1 text-start text-sm">{offers.map((o) => <li key={o.id} className="flex justify-between border-b border-line py-2"><span>{o.title}</span>{b.amountMinor > 0 && <b><Price money={o.price} /></b>}</li>)}</ul>
        {b.notes && b.status === "FAILED_NEEDS_ACTION" && <p className="mt-4 text-sm text-muted">{b.notes}</p>}
        <div className="mt-8 flex flex-wrap justify-center gap-3"><Link href="/my-bookings" className="btn btn-primary">My bookings</Link><a href="tel:+918688456166" className="btn btn-outline">Call us</a></div>
      </div>
    </div>
  );
}
