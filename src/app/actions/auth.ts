"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession, destroySession, hashPassword, newResetToken, passwordOk, sha256, verifyPassword } from "@/lib/auth";
import { rateLimited } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mailer";
import { env } from "@/lib/env";
import { logger } from "@/lib/log";

export type FormState = { error?: string; ok?: boolean; fieldErrors?: Record<string, string> };

const safeNext = (n: FormDataEntryValue | null) => {
  const s = typeof n === "string" ? n : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/my-bookings";
};

const email = z.string().trim().toLowerCase().email("Enter a valid email address").max(120);
const password = z.string().min(10, "Use at least 10 characters").max(100).refine((p) => passwordOk(p), "Include at least one letter and one number");

function fieldErrors(e: z.ZodError): FormState {
  const fe: Record<string, string> = {};
  for (const i of e.issues) fe[String(i.path[0])] ??= i.message;
  return { fieldErrors: fe, error: "Please check the highlighted fields." };
}

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  if (await rateLimited("register", 5, 600)) return { error: "Too many attempts. Please wait a few minutes." };
  const parsed = z
    .object({ name: z.string().trim().min(2, "Enter your name").max(80), email, password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fieldErrors(parsed.error);
  const { name, email: mail, password: pw } = parsed.data;
  if (await prisma.user.findUnique({ where: { email: mail } })) return { error: "An account with this email already exists. Try signing in." };
  // First admin: the address in ADMIN_EMAIL becomes admin on sign-up, but only while no admin exists yet.
  const ownerEmail = env().ADMIN_EMAIL?.trim().toLowerCase();
  const makeAdmin = !!ownerEmail && mail === ownerEmail && !(await prisma.user.findFirst({ where: { role: "ADMIN" }, select: { id: true } }));
  const user = await prisma.user.create({ data: { name, email: mail, passwordHash: await hashPassword(pw), ...(makeAdmin ? { role: "ADMIN" as const } : {}) } });
  await createSession(user.id, (await headers()).get("user-agent"));
  logger.info("user registered", { userId: user.id, admin: makeAdmin });
  redirect(makeAdmin ? "/admin" : safeNext(fd.get("next")));
}

const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12); // keeps timing similar when the user does not exist

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  if (await rateLimited("login", 8, 300)) return { error: "Too many attempts. Please wait a few minutes." };
  const parsed = z.object({ email, password: z.string().min(1).max(100) }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Enter your email and password." };
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) return { error: "Incorrect email or password." };
  await createSession(user.id, (await headers()).get("user-agent"));
  redirect(user.role === "ADMIN" && !fd.get("next") ? "/admin" : safeNext(fd.get("next")));
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function forgotAction(_: FormState, fd: FormData): Promise<FormState> {
  if (await rateLimited("forgot", 4, 900)) return { error: "Too many requests. Please try again later." };
  const parsed = z.object({ email }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { error: "Enter a valid email address." };
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user) {
    const { token, tokenHash } = newResetToken();
    await prisma.passwordReset.create({ data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + 3600_000) } });
    const link = `${env().APP_URL}/reset-password?token=${token}`;
    await sendMail(user.email, "Reset your password", `Hello ${user.name},\n\nUse this link within 1 hour to choose a new password:\n${link}\n\nIf you did not request this, you can ignore this email.`);
  }
  return { ok: true }; // identical response whether or not the account exists
}

export async function resetAction(_: FormState, fd: FormData): Promise<FormState> {
  if (await rateLimited("reset", 6, 900)) return { error: "Too many attempts. Please try again later." };
  const parsed = z
    .object({ token: z.string().length(64), password, confirm: z.string() })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords do not match" })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return fieldErrors(parsed.error);
  const row = await prisma.passwordReset.findUnique({ where: { tokenHash: sha256(parsed.data.token) } });
  if (!row || row.usedAt || row.expiresAt < new Date()) return { error: "This reset link is invalid or has expired. Request a new one." };
  await prisma.$transaction([
    prisma.user.update({ where: { id: row.userId }, data: { passwordHash: await hashPassword(parsed.data.password) } }),
    prisma.passwordReset.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
    prisma.session.deleteMany({ where: { userId: row.userId } }), // sign out everywhere
  ]);
  return { ok: true };
}
