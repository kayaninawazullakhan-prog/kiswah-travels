import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { createPromotionAction, togglePromotionAction } from "@/app/actions/admin";
export const dynamic = "force-dynamic";
export default async function Promos() {
  await requireAdmin();
  const rows = await prisma.promotion.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="space-y-6"><h1 className="text-3xl font-extrabold">Promotions</h1>
      <form action={createPromotionAction} className="card grid gap-3 p-5 sm:grid-cols-[1fr_2fr_140px_auto]"><input name="title" required placeholder="Title" className="field" aria-label="Title" /><input name="description" required placeholder="Description" className="field" aria-label="Description" /><input name="code" placeholder="Code (optional)" className="field" aria-label="Code" /><button className="btn btn-primary">Add</button></form>
      <ul className="space-y-3">{rows.length === 0 && <li className="card p-6 text-muted">No promotions yet.</li>}{rows.map((p) => <li key={p.id} className="card flex items-center justify-between gap-4 p-4"><div><p className="font-bold">{p.title} {p.code && <span className="chip ms-2">{p.code}</span>}</p><p className="text-sm text-muted">{p.description}</p></div><form action={togglePromotionAction}><input type="hidden" name="id" value={p.id} /><button className="btn btn-outline px-4 py-2">{p.active ? "Deactivate" : "Activate"}</button></form></li>)}</ul></div>
  );
}
