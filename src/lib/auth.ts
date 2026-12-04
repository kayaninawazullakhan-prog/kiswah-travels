import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "./db";
import { env } from "./env";

const COOKIE = "sid";
const DAYS = 30;
const key = () => new TextEncoder().encode(env().AUTH_SECRET);

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);
export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function createSession(userId: string, userAgent?: string | null) {
  const expiresAt = new Date(Date.now() + DAYS * 864e5);
  const s = await prisma.session.create({ data: { userId, expiresAt, userAgent: userAgent?.slice(0, 200) } });
  const jwt = await new SignJWT({ sid: s.id }).setProtectedHeader({ alg: "HS256" }).setExpirationTime(`${DAYS}d`).sign(key());
  (await cookies()).set(COOKIE, jwt, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const tok = jar.get(COOKIE)?.value;
  if (tok) {
    try {
      const { payload } = await jwtVerify(tok, key());
      await prisma.session.deleteMany({ where: { id: String(payload.sid) } });
    } catch { /* already invalid */ }
  }
  jar.delete(COOKIE);
}

export type SessionUser = { id: string; email: string; name: string; role: "CUSTOMER" | "ADMIN" };

/** Authoritative session check: signed cookie AND a live, unexpired DB session. */
export async function getUser(): Promise<SessionUser | null> {
  const tok = (await cookies()).get(COOKIE)?.value;
  if (!tok) return null;
  try {
    const { payload } = await jwtVerify(tok, key());
    const s = await prisma.session.findUnique({ where: { id: String(payload.sid) }, include: { user: true } });
    if (!s || s.expiresAt < new Date()) return null;
    return { id: s.user.id, email: s.user.email, name: s.user.name, role: s.user.role };
  } catch {
    return null;
  }
}

export async function requireUser(next = "/my-bookings"): Promise<SessionUser> {
  const u = await getUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(next)}`);
  return u;
}

/** Server-side admin authorization. Use in every admin page, layout and server action. */
export async function requireAdmin(): Promise<SessionUser> {
  const u = await getUser();
  if (!u) redirect("/login?next=/admin");
  if (u.role !== "ADMIN") redirect("/");
  return u;
}

export function newResetToken() {
  const token = randomBytes(32).toString("hex");
  return { token, tokenHash: sha256(token) };
}

export const passwordOk = (pw: string) => pw.length >= 10 && /[a-zA-Z]/.test(pw) && /\d/.test(pw);
