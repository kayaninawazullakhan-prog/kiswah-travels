import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function Reports() {
  await requireAdmin();
  const [byService, byStatus, paid] = await Promise.all([
    prisma.booking.groupBy({ by: ["service"], _count: true }), prisma.booking.groupBy({ by: ["status"], _count: true }),
    prisma.payment.groupBy({ by: ["currency"], where: { status: "PAID" }, _sum: { amountMinor: true }, _count: true }),
  ]);
  const Table = ({ title, rows }: { title: string; rows: [string, string | number][] }) => <div className="card p-5"><h2 className="font-extrabold">{title}</h2><ul className="mt-3 space-y-1 text-sm">{rows.length === 0 && <li className="text-muted">No data yet.</li>}{rows.map(([k, v]) => <li key={k} className="flex justify-between border-b border-line py-1"><span>{k}</span><b>{v}</b></li>)}</ul></div>;
  return (
    <div className="space-y-4"><h1 className="text-3xl font-extrabold">Reports</h1>
      <div className="grid gap-4 md:grid-cols-3"><Table title="Bookings by service" rows={byService.map((r) => [r.service, r._count])} /><Table title="Bookings by status" rows={byStatus.map((r) => [r.status, r._count])} /><Table title="Verified revenue (paid)" rows={paid.map((r) => [r.currency, ((r._sum.amountMinor ?? 0) / 100).toFixed(2) + ` (${r._count} payments)`])} /></div></div>
  );
}
