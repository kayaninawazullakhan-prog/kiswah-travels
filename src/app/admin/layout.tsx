import Link from "next/link";
import type { Metadata } from "next";
import { LayoutDashboard, Users, Ticket, Plug, MapPin, CreditCard, Percent, BarChart3, Inbox } from "lucide-react";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
const NAV = [["/admin", "Overview", LayoutDashboard], ["/admin/bookings", "Bookings", Ticket], ["/admin/customers", "Customers", Users], ["/admin/transactions", "Transactions", CreditCard], ["/admin/services", "Services & providers", Plug], ["/admin/destinations", "Destinations", MapPin], ["/admin/promotions", "Promotions", Percent], ["/admin/enquiries", "Enquiries", Inbox], ["/admin/reports", "Reports", BarChart3]] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin(); // authoritative server-side gate for every admin page
  return (
    <div className="bg-canvas"><div className="container-x grid gap-6 py-8 lg:grid-cols-[220px_1fr]">
      <nav aria-label="Admin" className="card h-fit p-3"><ul className="space-y-1">{NAV.map(([href, label, I]) => <li key={href}><Link href={href} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-navy hover:bg-sky"><I size={16} aria-hidden />{label}</Link></li>)}</ul></nav>
      <div className="min-w-0">{children}</div>
    </div></div>
  );
}
