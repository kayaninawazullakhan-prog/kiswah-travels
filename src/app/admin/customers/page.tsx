import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
export const dynamic = "force-dynamic";
export default async function Customers() {
  await requireAdmin();
  const users = await prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 200, select: { id: true, name: true, email: true, role: true, createdAt: true, _count: { select: { bookings: true } } } });
  return (
    <div><h1 className="mb-4 text-3xl font-extrabold">Customers</h1>
      <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-sky text-start"><tr>{["Name", "Email", "Role", "Bookings", "Joined"].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{users.map((u) => <tr key={u.id} className="border-t border-line"><td className="p-3 font-semibold">{u.name}</td><td className="p-3">{u.email}</td><td className="p-3">{u.role}</td><td className="p-3">{u._count.bookings}</td><td className="p-3">{u.createdAt.toLocaleDateString("en-GB")}</td></tr>)}</tbody></table></div></div>
  );
}
