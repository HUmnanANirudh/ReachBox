import { migrate } from "drizzle-orm/bun-sql/migrator";
import { fileURLToPath } from "node:url";
import type { Database } from "./client";

/**
 * Applies pending migrations. "../drizzle" resolves next to this file in the repo and
 * next to dist/ in the bundled image, where the Dockerfile copies the folder.
 */
export function runMigrations(db: Database) {
  return migrate(db, { migrationsFolder: fileURLToPath(new URL("../drizzle", import.meta.url)) });
}
