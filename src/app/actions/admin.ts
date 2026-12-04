"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

const audit = (actorId: string, action: string, entity: string, meta?: object) => prisma.auditLog.create({ data: { actorId, action, entity, meta: meta as never } });

const STATUSES = ["REQUESTED", "PENDING_PAYMENT", "PAID", "CONFIRMED", "FAILED_NEEDS_ACTION", "CANCELLED", "REFUNDED"] as const;
export async function setBookingStatusAction(fd: FormData) {
  const admin = await requireAdmin(); // every admin action re-checks authorization server-side
  const p = z.object({ id: z.string().min(1), status: z.enum(STATUSES), note: z.string().max(500).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const b = await prisma.booking.findUnique({ where: { id: p.data.id } });
  if (!b) return;
  // An admin cannot mark money as received. PAID/CONFIRMED-after-payment only come from the verified webhook.
  if (["PAID"].includes(p.data.status)) return;
  if (p.data.status === "CONFIRMED" && b.paymentStatus !== "PAID" && b.status !== "REQUESTED") return;
  await prisma.booking.update({ where: { id: b.id }, data: { status: p.data.status, notes: p.data.note ? `${b.notes ? b.notes + "\n" : ""}[admin] ${p.data.note}` : b.notes } });
  await audit(admin.id, "booking.status", b.ref, { from: b.status, to: p.data.status });
  revalidatePath("/admin/bookings");
}

export async function toggleDestinationAction(fd: FormData) {
  const admin = await requireAdmin();
  const slug = String(fd.get("slug") ?? "");
  const d = await prisma.destination.findUnique({ where: { slug } });
  if (!d) return;
  await prisma.destination.update({ where: { slug }, data: { published: !d.published } });
  await audit(admin.id, "destination.toggle", slug, { published: !d.published });
  revalidatePath("/admin/destinations"); revalidatePath("/destinations");
}

export async function createPromotionAction(fd: FormData) {
  const admin = await requireAdmin();
  const p = z.object({ title: z.string().trim().min(2).max(80), description: z.string().trim().min(2).max(300), code: z.string().trim().max(20).optional() }).safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const row = await prisma.promotion.create({ data: { title: p.data.title, description: p.data.description, code: p.data.code || null, imageKey: "beach" } });
  await audit(admin.id, "promotion.create", row.id);
  revalidatePath("/admin/promotions");
}

export async function togglePromotionAction(fd: FormData) {
  const admin = await requireAdmin();
  const id = String(fd.get("id") ?? "");
  const r = await prisma.promotion.findUnique({ where: { id } });
  if (!r) return;
  await prisma.promotion.update({ where: { id }, data: { active: !r.active } });
  await audit(admin.id, "promotion.toggle", id);
  revalidatePath("/admin/promotions");
}

export async function setProviderEnabledAction(fd: FormData) {
  const admin = await requireAdmin();
  const p = z.object({ service: z.enum(["FLIGHT", "HOTEL", "TRAIN", "BUS", "CAR", "TRANSFER", "CRUISE", "HOLIDAY", "ACTIVITY"]), providerId: z.string().min(1).max(40), enabled: z.enum(["true", "false"]) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  await prisma.providerSetting.upsert({ where: { service_providerId: { service: p.data.service, providerId: p.data.providerId } }, create: { service: p.data.service, providerId: p.data.providerId, enabled: p.data.enabled === "true" }, update: { enabled: p.data.enabled === "true" } });
  await audit(admin.id, "provider.enabled", `${p.data.service}:${p.data.providerId}`, { enabled: p.data.enabled });
  revalidatePath("/admin/services");
}
