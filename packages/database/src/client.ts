import { drizzle } from "drizzle-orm/bun-sql";
import * as schema from "./schema";

/** Each service creates its own client from its own validated env. */
export function createDb(databaseUrl: string) {
  return drizzle(databaseUrl, { schema, casing: "snake_case" });
}

export type Database = ReturnType<typeof createDb>;
