import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().int().default(4000),
  WEB_ORIGIN: z.url().default("http://localhost:5173"),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  NEON_AUTH_BASE_URL: z.url(),
  NEON_AUTH_JWKS_URL: z.url(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
