import "server-only";
import nodemailer from "nodemailer";
import { env } from "./env";
import { logger } from "./log";

/** Sends email over SMTP. With no SMTP configured it logs a notice (never the message body). */
export async function sendMail(to: string, subject: string, text: string) {
  const e = env();
  if (!e.SMTP_HOST) {
    logger.warn("email not sent: SMTP not configured", { subject });
    if (process.env.NODE_ENV !== "production") console.log(`\n[dev email] to=${to}\nsubject=${subject}\n${text}\n`);
    return false;
  }
  try {
    const tx = nodemailer.createTransport({ host: e.SMTP_HOST, port: Number(e.SMTP_PORT), secure: e.SMTP_PORT === "465", auth: e.SMTP_USER ? { user: e.SMTP_USER, pass: e.SMTP_PASSWORD } : undefined });
    await tx.sendMail({ from: e.MAIL_FROM ?? e.SMTP_USER, to, subject, text });
    return true;
  } catch (err) {
    logger.error("email failed", { subject, error: err instanceof Error ? err.message : "unknown" });
    return false;
  }
}
