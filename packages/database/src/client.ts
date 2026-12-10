import { drizzle } from "drizzle-orm/bun-sql";
import * as schema from "./schema";

/** Each service creates its own client from its own validated env. */
export function createDb(databaseUrl: string) {
  // No `casing` option: the migrations created camelCase columns ("userId"), and the
  // client must use the same names.
  return drizzle(databaseUrl, { schema });
}

export type Database = ReturnType<typeof createDb>;
