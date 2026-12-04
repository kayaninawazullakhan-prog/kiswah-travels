"use server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { rateLimited } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mailer";

export type ContactState = { ok?: boolean; error?: string; fieldErrors?: Record<string, string> };
const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(120),
  message: z.string().trim().min(10, "Please write a little more").max(2000),
  website: z.string().max(0).optional(), // honeypot
});

export async function contactAction(_: ContactState, fd: FormData): Promise<ContactState> {
  if (await rateLimited("contact", 5, 600)) return { error: "Too many messages. Please try again later." };
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) {
    const fe: Record<string, string> = {};
    for (const i of p.error.issues) fe[String(i.path[0])] ??= i.message;
    return fe.website ? { ok: true } : { fieldErrors: fe, error: "Please check the highlighted fields." };
  }
  await prisma.enquiry.create({ data: { name: p.data.name, email: p.data.email, message: p.data.message } });
  void sendMail("kiswahtourstravels@gmail.com", `Website enquiry from ${p.data.name}`, `${p.data.name} <${p.data.email}>\n\n${p.data.message}`).catch(() => {});
  return { ok: true };
}
