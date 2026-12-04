import { createHash } from "node:crypto";
import { z } from "zod";

// Validated, server-side only. Never import this file from a client component.
const schema = z.object({
  DATABASE_URL: z.string().min(1),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  DEMO_MODE: z.enum(["true", "false"]).default("false"),
  ADMIN_EMAIL: z.string().email().optional(),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().default("587"),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  MAIL_FROM: z.string().optional(),
  // LIA (AI assistant). Provider is chosen by AI_PROVIDER; keys stay server-side.
  AI_PROVIDER: z.enum(["anthropic", "google"]).optional(),
  AI_MODEL: z.string().optional(),
  ANTHROPIC_API_KEY: z.string().optional(),
  GOOGLE_AI_API_KEY: z.string().optional(),
  GOOGLE_MAPS_API_KEY: z.string().optional(),
  TICKETMASTER_API_KEY: z.string().optional(),
  LIA_DAILY_LLM_CALLS: z.coerce.number().int().min(0).default(2000),
});

let cached: z.infer<typeof schema> | null = null;

export function env() {
  if (!cached) {
    const blank = (v?: string) => (v === "" ? undefined : v);
    const raw: Record<string, string | undefined> = Object.fromEntries(
      Object.keys(schema.shape).map((k) => [k, blank(process.env[k])]),
    );
    // Fallback for hosted demos: if AUTH_SECRET is not set, derive a stable server-only
    // secret from DATABASE_URL (itself private). Set AUTH_SECRET to override.
    if (!raw.AUTH_SECRET && raw.DATABASE_URL) {
      raw.AUTH_SECRET = createHash("sha256").update("kiswah-auth:" + raw.DATABASE_URL).digest("hex");
    }
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      throw new Error("Invalid environment: " + parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
    }
    cached = parsed.data;
  }
  return cached;
}

export const demoMode = () => env().DEMO_MODE === "true";
export const paymentsConfigured = () => !!env().STRIPE_SECRET_KEY && !!env().STRIPE_WEBHOOK_SECRET;
