import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { toggleDestinationAction } from "@/app/actions/admin";
export const dynamic = "force-dynamic";
export default async function Dests() {
  await requireAdmin();
  const rows = await prisma.destination.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  return (
    <div><h1 className="mb-4 text-3xl font-extrabold">Destinations</h1>
      <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-sky"><tr>{["Name", "Country", "Region", "Published", ""].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{rows.map((d) => <tr key={d.slug} className="border-t border-line"><td className="p-3 font-semibold">{d.name}</td><td className="p-3">{d.country}</td><td className="p-3">{d.region}</td><td className="p-3">{d.published ? "Yes" : "Hidden"}</td>
          <td className="p-3"><form action={toggleDestinationAction}><input type="hidden" name="slug" value={d.slug} /><button className="text-xs font-semibold text-primary">{d.published ? "Hide" : "Publish"}</button></form></td></tr>)}</tbody></table></div></div>
  );
}
