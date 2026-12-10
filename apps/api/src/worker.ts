import { RedisClient } from "bun";
import { createTransport } from "nodemailer";
import { createDb } from "@reachbox/database";
import {
  createEmailQueue,
  createRedisConnection,
  enqueueEmails,
  QUEUE_NAMES,
  Worker,
} from "@reachbox/redis";
import { loadWorkerEnv } from "./config";
import { createEmailRepository, createSlackRepository } from "./repositories";
import { createHourlyLimit } from "./worker/hourly-limit";
import { createLimitAlert } from "./worker/limit-alert";
import { createSendEmail } from "./worker/send-email";

const env = loadWorkerEnv();
const db = createDb(env.DATABASE_URL);
const repo = createEmailRepository(db);
const slack = createSlackRepository(db);
const connection = createRedisConnection(env.REDIS_URL);
const counters = new RedisClient(env.REDIS_URL);
const queue = createEmailQueue(connection);

// One SMTP transport per sender mailbox.
const transports = new Map(
  env.SMTP_SENDERS.map(({ user, pass }) => [
    user,
    createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      auth: { user, pass },
    }),
  ]),
);

// Restart safety: re-enqueue every waiting email. Existing jobs share the email's id,
// so this only fills gaps (e.g. the API crashed between saving rows and enqueueing).
const waiting = await repo.findUnfinished();
await enqueueEmails(queue, waiting);
console.log(`reconciled ${waiting.length} unfinished email(s)`);

const worker = new Worker(
  QUEUE_NAMES.email,
  createSendEmail({
    repo,
    hourlyLimit: createHourlyLimit(counters, env.MAX_EMAILS_PER_HOUR_PER_SENDER),
    transports,
    limitAlert: createLimitAlert({
      redis: counters,
      findWebhook: async (userId) => (await slack.find(userId))?.webhookUrl,
    }),
  }),
  {
    connection,
    concurrency: env.WORKER_CONCURRENCY,
    // Lives in Redis, so the gap between sends holds across every worker instance.
    limiter: env.MIN_SEND_DELAY_MS > 0 ? { max: 1, duration: env.MIN_SEND_DELAY_MS } : undefined,
  },
);
worker.on("failed", (job, error) => console.error(`job ${job?.id} failed:`, error.message));
console.log(`worker started (concurrency ${env.WORKER_CONCURRENCY})`);

const shutdown = async () => {
  await worker.close(); // lets in-flight sends finish
  await queue.close();
  counters.close();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
