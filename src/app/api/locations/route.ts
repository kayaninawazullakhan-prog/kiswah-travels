import { NextResponse } from "next/server";
import { searchLocations } from "@/lib/locations";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const kind = u.searchParams.get("kind");
  const q = (u.searchParams.get("q") ?? "").slice(0, 40);
  if (kind !== "airport" && kind !== "city" && kind !== "station") return NextResponse.json({ error: "bad kind" }, { status: 400 });
  return NextResponse.json({ items: searchLocations(kind, q) });
}
