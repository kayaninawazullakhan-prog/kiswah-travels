import Link from "next/link";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { paymentsConfigured } from "@/lib/env";
import { startPaymentAction } from "@/app/actions/booking";
import { Price } from "@/components/prefs-context";
import type { Offer } from "@/lib/providers/types";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };
const MSG: Record<string, string> = {
  notconfigured: "Online payment is not switched on yet. Your booking is saved; our team will contact you to complete payment.",
  gateway: "We could not reach the payment provider. Nothing was charged. Please try again.",
  cancelled: "Payment was cancelled. Nothing was charged. You can try again below.",
  rate: "Too many attempts. Please wait a few minutes.",
};

export default async function PaymentPage({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ error?: string }> }) {
  const { ref } = await params;
  const { error } = await searchParams;
  if (!/^KT-[A-Z0-9]{8}$/.test(ref)) notFound();
  const b = await prisma.booking.findUnique({ where: { ref } });
  if (!b) notFound();
  if (b.status !== "PENDING_PAYMENT") redirect(`/confirmation/${ref}`);
  const offers = b.offer as unknown as Offer[];
  return (
    <div className="container-x max-w-xl py-14">
      <div className="card p-8">
        <h1 className="text-2xl font-extrabold">Review and pay</h1>
        <p className="mt-1 text-sm text-muted">Reference <b>{ref}</b></p>
        {error && MSG[error] && <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{MSG[error]}</p>}
        <ul className="mt-5 space-y-1 text-sm">{offers.map((o) => <li key={o.id}>{o.title}</li>)}</ul>
        <p className="mt-5 flex justify-between border-t border-line pt-4 text-xl font-extrabold"><span>Total</span><Price money={{ minor: b.amountMinor, currency: b.currency }} /></p>
        <form action={startPaymentAction.bind(null, ref)} className="mt-6">
          <button className="btn btn-primary w-full py-3.5" disabled={!paymentsConfigured()}>Pay securely</button>
        </form>
        {!paymentsConfigured() && <p className="mt-3 text-sm text-muted">Payment gateway not configured yet (owner: add the Stripe keys in the server environment).</p>}
        <p className="mt-4 text-xs text-muted">You will be redirected to our payment provider. Your booking is confirmed only after the payment is verified and the supplier confirms it.</p>
        <Link href="/my-bookings" className="mt-4 block text-center text-sm font-semibold text-primary">Pay later from My Bookings</Link>
      </div>
    </div>
  );
}
