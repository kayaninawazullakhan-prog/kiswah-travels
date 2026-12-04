import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function Enquiries() {
  await requireAdmin();
  const rows = await prisma.enquiry.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  return (
    <div><h1 className="mb-4 text-3xl font-extrabold">Enquiries</h1>
      <ul className="space-y-3">{rows.length === 0 && <li className="card p-6 text-muted">No enquiries yet.</li>}{rows.map((e) => <li key={e.id} className="card p-5"><p className="text-xs text-muted">{e.createdAt.toLocaleString("en-GB")}</p><p className="font-bold">{e.name} · <a className="text-primary" href={`mailto:${e.email}`}>{e.email}</a></p><p className="mt-1 whitespace-pre-wrap text-sm">{e.message}</p></li>)}</ul></div>
  );
}
