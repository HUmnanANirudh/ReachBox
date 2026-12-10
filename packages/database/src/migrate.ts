import { createDb } from "./client";
import { runMigrations } from "./migrations";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

await runMigrations(createDb(url));
console.log("Migrations applied");
process.exit(0);
