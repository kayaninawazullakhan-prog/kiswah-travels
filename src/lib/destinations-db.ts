import "server-only";
import { prisma } from "./db";
import { DESTINATIONS, findSeed, type DestinationSeed } from "./destinations";
import type { ImageKey } from "./images";

export type DestView = Omit<DestinationSeed, "imageKey"> & { imageKey: ImageKey | "" };

/** Published destinations from the database (editable in admin), falling back to built-in content if the DB is unreachable. */
export async function getDestinations(): Promise<DestView[]> {
  try {
    const rows = await prisma.destination.findMany({ where: { published: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
    if (!rows.length) return DESTINATIONS;
    return rows.map((r) => {
      const seed = findSeed(r.slug);
      return { ...(seed ?? { gallery: [], attractions: [], info: { bestTime: "-", currency: "-", language: "-", airport: "-" }, related: [] }), slug: r.slug, name: r.name, country: r.country, region: r.region as DestinationSeed["region"], blurb: r.blurb, imageKey: r.imageKey as ImageKey | "" };
    });
  } catch {
    return DESTINATIONS;
  }
}

export async function getDestination(slug: string): Promise<DestView | null> {
  return (await getDestinations()).find((d) => d.slug === slug) ?? null;
}
