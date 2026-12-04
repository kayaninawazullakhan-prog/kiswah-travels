import { NextResponse } from "next/server";
import { z } from "zod";
import { rateLimited } from "@/lib/rate-limit";
import { runLia } from "@/lib/ai/agent";
import { withSlot } from "@/lib/ai/limits";
import { logger } from "@/lib/log";

export const runtime = "nodejs";
export const maxDuration = 60;

const body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(1000) })).min(1).max(24),
  page: z.object({ path: z.string().startsWith("/").max(200), title: z.string().max(120).optional() }).default({ path: "/" }),
});

export async function POST(req: Request) {
  if (await rateLimited("lia", 12, 60)) return NextResponse.json({ error: "You are sending messages too quickly. Please wait a moment." }, { status: 429 });
  if (Number(req.headers.get("content-length") ?? 0) > 40_000) return NextResponse.json({ error: "Message too large." }, { status: 413 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.messages[parsed.data.messages.length - 1].role !== "user") return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const started = Date.now();
  try {
    const out = await withSlot(() => runLia(parsed.data.messages, parsed.data.page));
    logger.info("lia request", { mode: out.mode, steps: out.steps.length, ms: Date.now() - started, path: parsed.data.page.path });
    return NextResponse.json(out);
  } catch (e) {
    if ((e as Error).message === "BUSY") return NextResponse.json({ error: "LIA is very busy right now. Please try again in a moment." }, { status: 503 });
    logger.error("lia failed", { ms: Date.now() - started });
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
