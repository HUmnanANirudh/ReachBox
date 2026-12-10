import { z } from "zod";

/** SMTP_SENDERS="alice@ethereal.email:pass1,bob@ethereal.email:pass2". Passwords may contain ":". */
const smtpSenders = z
  .string()
  .transform((value) =>
    value
      .split(",")
      .map((pair) => pair.trim())
      .filter(Boolean)
      .map((pair) => {
        const at = pair.indexOf(":");
        return { user: pair.slice(0, at), pass: pair.slice(at + 1) };
      }),
  )
  .pipe(
    z
      .array(z.object({ user: z.email(), pass: z.string().min(1) }))
      .min(1, "Add at least one user:pass pair"),
  );

const shared = {
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),
  SMTP_SENDERS: smtpSenders,
};

const apiSchema = z.object({
  ...shared,
  PORT: z.coerce.number().int().default(4000),
  WEB_ORIGIN: z.url().default("http://localhost:5173"),
  NEON_AUTH_JWKS_URL: z.url(),
  /** Guards the Bull Board at /api/admin/queues; required to see it in production. */
  BULL_BOARD_PASSWORD: z.string().min(8).optional(),
  /** A Slack app (api.slack.com/apps) enables "Connect Slack"; leave both unset to hide it. */
  SLACK_CLIENT_ID: z.string().min(1).optional(),
  SLACK_CLIENT_SECRET: z.string().min(1).optional(),
  /** Search through Elasticsearch (typo-tolerant, prefix as you type); Postgres if unset. */
  ELASTICSEARCH_URL: z.url().optional(),
});

const workerSchema = z.object({
  ...shared,
  SMTP_HOST: z.string().default("smtp.ethereal.email"),
  SMTP_PORT: z.coerce.number().int().default(587),
  WORKER_CONCURRENCY: z.coerce.number().int().positive().default(5),
  MIN_SEND_DELAY_MS: z.coerce.number().int().nonnegative().default(2000),
  MAX_EMAILS_PER_HOUR_PER_SENDER: z.coerce.number().int().positive().default(200),
});

function load<T extends z.ZodType>(schema: T): z.infer<T> {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    console.error("Invalid environment variables:", z.flattenError(parsed.error).fieldErrors);
    process.exit(1);
  }
  return parsed.data;
}

/** Each process validates only what it uses, so the worker doesn't need auth settings. */
export const loadApiEnv = () => load(apiSchema);
export const loadWorkerEnv = () => load(workerSchema);
export type ApiEnv = z.infer<typeof apiSchema>;
export type WorkerEnv = z.infer<typeof workerSchema>;
