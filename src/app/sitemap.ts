import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

const PAGES = [
  "", "/flights", "/hotels", "/trains", "/buses", "/car-rentals", "/transfers", "/cruises",
  "/holidays", "/activities", "/destinations", "/about", "/contact", "/privacy", "/terms",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const base = env().APP_URL.replace(/\/$/, "");
  const now = new Date();
  return PAGES.map((p) => ({ url: `${base}${p}`, lastModified: now, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7 }));
}
