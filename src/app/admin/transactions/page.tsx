import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Price } from "@/components/prefs-context";
export const dynamic = "force-dynamic";
export default async function Transactions() {
  await requireAdmin();
  const rows = await prisma.payment.findMany({ orderBy: { createdAt: "desc" }, take: 200, include: { booking: { select: { ref: true } } } });
  return (
    <div><h1 className="mb-4 text-3xl font-extrabold">Transactions</h1>
      <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-sky"><tr>{["Date", "Booking", "Gateway", "Amount", "Status"].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{rows.length === 0 && <tr><td colSpan={5} className="p-6 text-muted">No payments yet.</td></tr>}
          {rows.map((p) => <tr key={p.id} className="border-t border-line"><td className="p-3">{p.createdAt.toLocaleString("en-GB")}</td><td className="p-3">{p.booking.ref}</td><td className="p-3">{p.gateway}</td><td className="p-3"><Price money={{ minor: p.amountMinor, currency: p.currency }} /></td><td className="p-3">{p.status}</td></tr>)}</tbody></table></div></div>
  );
}
