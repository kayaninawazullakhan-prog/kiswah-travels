import { NextResponse } from "next/server";
import { rateLimited } from "@/lib/rate-limit";
import { isService } from "@/lib/providers/types";
import { runSearch } from "@/lib/search";

export async function GET(req: Request, ctx: { params: Promise<{ service: string }> }) {
  const { service } = await ctx.params;
  if (!isService(service)) return NextResponse.json({ status: "error", code: "VALIDATION", message: "Unknown service" }, { status: 404 });
  if (await rateLimited("search", 40, 60)) return NextResponse.json({ status: "error", code: "RATE_LIMIT", message: "Too many searches. Please wait a moment." }, { status: 429 });
  const out = await runSearch(service, Object.fromEntries(new URL(req.url).searchParams));
  if (out.status === "ok") return NextResponse.json({ status: "ok", demo: out.demo, offers: out.offers, checkedAt: out.checkedAt, provider: out.providerLabel });
  if (out.status === "not_connected") return NextResponse.json(out);
  const { httpStatus, ...rest } = out;
  return NextResponse.json(rest, { status: httpStatus });
}
