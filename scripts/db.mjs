// Local PostgreSQL for development (no installer needed). Run: npm run db:start
// Production should use a managed PostgreSQL and set DATABASE_URL instead.
import EmbeddedPostgres from "embedded-postgres";
import fs from "node:fs";

const dataDir = new URL("../.pgdata", import.meta.url).pathname;
const fresh = !fs.existsSync(dataDir);
const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "travel",
  password: "travel_local_dev",
  port: 5433,
  persistent: true,
});
if (fresh) await pg.initialise();
await pg.start();
if (fresh) await pg.createDatabase("travel");
console.log("PostgreSQL running on postgresql://travel:travel_local_dev@localhost:5433/travel (Ctrl+C to stop)");
const stop = async () => { await pg.stop(); process.exit(0); };
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
setInterval(() => {}, 1 << 30);
