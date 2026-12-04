// Usage: npm run admin:create -- you@example.com "Your Name" "a-long-password-123"
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const [email, name, password] = process.argv.slice(2);
if (!email || !name || !password) { console.error('Usage: npm run admin:create -- email "Name" "password"'); process.exit(1); }
if (password.length < 10) { console.error("Password must be at least 10 characters"); process.exit(1); }
async function main() {
  const prisma = new PrismaClient();
  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.upsert({ where: { email: email.toLowerCase() }, update: { role: "ADMIN", passwordHash, name }, create: { email: email.toLowerCase(), name, passwordHash, role: "ADMIN" } });
  console.log(`Admin ready: ${email}`);
  await prisma.$disconnect();
}
main().catch((e) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });
