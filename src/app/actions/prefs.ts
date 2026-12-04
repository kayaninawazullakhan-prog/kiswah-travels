"use server";
import { cookies } from "next/headers";
import { CURRENCY_CODES } from "@/lib/currency";
import { isLocale } from "@/lib/i18n";

const opts = { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" as const };

export async function setCurrency(code: string) {
  if (!CURRENCY_CODES.includes(code)) return;
  (await cookies()).set("currency", code, opts);
}

export async function setLocale(code: string) {
  if (!isLocale(code)) return;
  (await cookies()).set("locale", code, opts);
}
