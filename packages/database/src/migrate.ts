import { migrate } from "drizzle-orm/bun-sql/migrator";
import { createDb } from "./client";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

await migrate(createDb(url), { migrationsFolder: new URL("../drizzle", import.meta.url).pathname });
console.log("Migrations applied");
process.exit(0);
