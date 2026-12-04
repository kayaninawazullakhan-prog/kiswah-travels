import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { setBookingStatusAction } from "@/app/actions/admin";
import { Price } from "@/components/prefs-context";
import type { Offer } from "@/lib/providers/types";

export const dynamic = "force-dynamic";
const STATUSES = ["REQUESTED", "PENDING_PAYMENT", "CONFIRMED", "FAILED_NEEDS_ACTION", "CANCELLED", "REFUNDED"];
export default async function Bookings({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const { status } = await searchParams;
  const rows = await prisma.booking.findMany({ where: status && [...STATUSES, "PAID"].includes(status) ? { status: status as never } : {}, orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <div className="space-y-4"><h1 className="text-3xl font-extrabold">Bookings</h1>
      <div className="flex flex-wrap gap-2">{["", ...STATUSES].map((s) => <a key={s} href={s ? `?status=${s}` : "?"} className={`chip ${status === s || (!status && !s) ? "!bg-primary !text-white" : ""}`}>{s || "All"}</a>)}</div>
      <div className="space-y-3">{rows.length === 0 && <p className="card p-6 text-muted">No bookings.</p>}
        {rows.map((b) => {
          const o = b.offer as unknown as Offer[]; const c = b.contact as { name: string; email: string; phone: string };
          return <div key={b.id} className="card p-5"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs text-muted">{b.ref} · {b.createdAt.toLocaleString("en-GB")} · {b.service}</p><p className="font-bold">{o.map((x) => x.title).join(" + ")}</p><p className="text-sm text-muted">{c.name} · {c.email} · {c.phone}</p>{b.notes && <p className="mt-1 text-sm">{b.notes}</p>}</div>
            <div className="text-end"><p className="font-extrabold">{b.amountMinor ? <Price money={{ minor: b.amountMinor, currency: b.currency }} /> : "No price"}</p><p className="text-xs">Payment: {b.paymentStatus}</p></div></div>
            <form action={setBookingStatusAction} className="mt-3 flex flex-wrap items-center gap-2"><input type="hidden" name="id" value={b.id} />
              <select name="status" defaultValue={b.status === "PAID" ? "REQUESTED" : b.status} className="field !w-auto py-2" aria-label="Status">{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
              <input name="note" placeholder="Internal note" className="field !w-64 py-2" /><button className="btn btn-outline px-4 py-2">Update</button><span className="text-xs text-muted">Current: {b.status}</span></form></div>;
        })}</div></div>
  );
}
