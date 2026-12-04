import "server-only";
import { headers } from "next/headers";

// In-memory sliding window. Fine for a single server; use Redis/Upstash when running several instances.
const hits = new Map<string, number[]>();

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
}

export async function rateLimited(bucket: string, limit: number, windowSec = 60) {
  const key = `${bucket}:${await clientIp()}`;
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => t > now - windowSec * 1000);
  if (arr.length >= limit) { hits.set(key, arr); return true; }
  arr.push(now);
  hits.set(key, arr);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.length || v[v.length - 1] < now - 3600_000) hits.delete(k);
  return false;
}
