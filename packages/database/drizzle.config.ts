import { defineConfig } from "drizzle-kit";

// `generate` only diffs the schema files, so no connection is needed here.
// Migrations are applied by src/migrate.ts using Bun's native Postgres driver.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema/index.ts",
  out: "./drizzle",
});
