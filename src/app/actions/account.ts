"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";

const t = z.object({
  title: z.enum(["Mr", "Mrs", "Ms", "Miss", "Mstr", "Dr"]),
  firstName: z.string().trim().min(1).max(40), lastName: z.string().trim().min(1).max(40),
  dateOfBirth: z.string().optional(), nationality: z.string().trim().max(40).optional(),
});

export async function addTravellerAction(fd: FormData) {
  const u = await requireUser("/profile");
  const p = t.safeParse(Object.fromEntries(fd));
  if (!p.success) return;
  const count = await prisma.traveller.count({ where: { userId: u.id } });
  if (count >= 20) return;
  await prisma.traveller.create({ data: { userId: u.id, ...p.data, dateOfBirth: p.data.dateOfBirth ? new Date(p.data.dateOfBirth) : null, nationality: p.data.nationality || null } });
  revalidatePath("/profile");
}

export async function deleteTravellerAction(fd: FormData) {
  const u = await requireUser("/profile");
  const id = String(fd.get("id") ?? "");
  await prisma.traveller.deleteMany({ where: { id, userId: u.id } }); // scoped to the signed-in user
  revalidatePath("/profile");
}

export async function updateNameAction(fd: FormData) {
  const u = await requireUser("/profile");
  const name = z.string().trim().min(2).max(80).safeParse(fd.get("name"));
  if (name.success) await prisma.user.update({ where: { id: u.id }, data: { name: name.data } });
  revalidatePath("/profile");
}
