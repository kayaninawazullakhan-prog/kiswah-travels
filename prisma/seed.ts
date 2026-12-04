import { PrismaClient } from "@prisma/client";
import { DESTINATIONS } from "../src/lib/destinations";

const prisma = new PrismaClient();
async function main() {
  for (const [i, d] of DESTINATIONS.entries()) {
    await prisma.destination.upsert({
      where: { slug: d.slug },
      update: {},
      create: { slug: d.slug, name: d.name, country: d.country, region: d.region, blurb: d.blurb, imageKey: d.imageKey, sortOrder: i },
    });
  }
  console.log(`Seeded ${DESTINATIONS.length} destinations`);
}
main().finally(() => prisma.$disconnect());
