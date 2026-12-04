import type { Metadata } from "next";
import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { addTravellerAction, deleteTravellerAction, updateNameAction } from "@/app/actions/account";

export const metadata: Metadata = { title: "Profile", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Profile() {
  const u = await requireUser("/profile");
  const travellers = await prisma.traveller.findMany({ where: { userId: u.id }, orderBy: { createdAt: "asc" } });
  return (
    <div className="bg-canvas"><div className="container-x max-w-3xl space-y-6 py-10">
      <h1 className="text-3xl font-extrabold">Profile</h1>
      <form action={updateNameAction} className="card flex flex-wrap items-end gap-4 p-6">
        <div className="min-w-48 flex-1"><label className="label" htmlFor="name">Name</label><input id="name" name="name" className="field" defaultValue={u.name} /></div>
        <div className="min-w-48 flex-1"><label className="label">Email</label><input className="field" value={u.email} disabled readOnly /></div>
        <button className="btn btn-primary">Save</button>
      </form>
      <section className="card p-6">
        <h2 className="text-xl font-extrabold">Saved travellers</h2>
        <ul className="mt-4 divide-y divide-line">{travellers.length === 0 && <li className="py-3 text-sm text-muted">None saved yet.</li>}
          {travellers.map((t) => <li key={t.id} className="flex items-center justify-between py-3"><span className="text-sm font-semibold">{t.title} {t.firstName} {t.lastName}</span>
            <form action={deleteTravellerAction}><input type="hidden" name="id" value={t.id} /><button className="text-danger" aria-label={`Remove ${t.firstName}`}><Trash2 size={18} /></button></form></li>)}
        </ul>
        <form action={addTravellerAction} className="mt-4 grid gap-3 sm:grid-cols-[90px_1fr_1fr_auto]">
          <select name="title" className="field" aria-label="Title">{["Mr", "Mrs", "Ms", "Miss", "Mstr", "Dr"].map((x) => <option key={x}>{x}</option>)}</select>
          <input name="firstName" required placeholder="First name" className="field" aria-label="First name" />
          <input name="lastName" required placeholder="Last name" className="field" aria-label="Last name" />
          <button className="btn btn-outline">Add</button>
        </form>
      </section>
    </div></div>
  );
}
