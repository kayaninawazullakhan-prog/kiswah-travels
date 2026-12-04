import { prisma } from "@/lib/db";
import { demoMode, paymentsConfigured } from "@/lib/env";

export const dynamic = "force-dynamic";
export default async function Overview() {
  const [users, bookings, requested, pending, confirmed, failed, enquiries] = await Promise.all([
    prisma.user.count(), prisma.booking.count(), prisma.booking.count({ where: { status: "REQUESTED" } }), prisma.booking.count({ where: { status: "PENDING_PAYMENT" } }),
    prisma.booking.count({ where: { status: "CONFIRMED" } }), prisma.booking.count({ where: { status: "FAILED_NEEDS_ACTION" } }), prisma.enquiry.count(),
  ]);
  const tiles = [["Customers", users], ["All bookings", bookings], ["Quote requests", requested], ["Awaiting payment", pending], ["Confirmed", confirmed], ["Need action", failed], ["Enquiries", enquiries]];
  return (
    <div className="space-y-6"><h1 className="text-3xl font-extrabold">Overview</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{tiles.map(([l, n]) => <div key={l as string} className="card p-5"><p className="text-sm text-muted">{l}</p><p className="text-3xl font-extrabold text-navy">{n}</p></div>)}</div>
      <div className="card p-5 text-sm"><p><b>Mode:</b> {demoMode() ? "Demo content ON (results are samples and cannot be booked)" : "Live"}</p><p className="mt-1"><b>Payments:</b> {paymentsConfigured() ? "Stripe configured" : "Not configured: add STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET"}</p></div>
    </div>
  );
}
