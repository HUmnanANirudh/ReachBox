import { Queue } from "bullmq";
import type { EmailJobData } from "@reachbox/shared";
import type { RedisConnection } from "./connection";

export const QUEUE_NAMES = {
  email: "email-send",
} as const;

export function createEmailQueue(connection: RedisConnection) {
  return new Queue<EmailJobData>(QUEUE_NAMES.email, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: "exponential", delay: 5_000 },
      removeOnComplete: { age: 24 * 3600 },
      removeOnFail: { age: 7 * 24 * 3600 },
    },
  });
}

export type EmailQueue = ReturnType<typeof createEmailQueue>;

/**
 * Adds one delayed job per email. `jobId = email id`, so adding an email that already
 * has a job is a no-op: safe for retries, double submits and startup reconciliation.
 */
export async function enqueueEmails(
  queue: EmailQueue,
  emails: readonly { id: string; scheduledAt: Date }[],
) {
  const now = Date.now();
  for (let i = 0; i < emails.length; i += 500) {
    await queue.addBulk(
      emails.slice(i, i + 500).map((e) => ({
        name: "send",
        data: { emailId: e.id },
        opts: { jobId: e.id, delay: Math.max(0, e.scheduledAt.getTime() - now) },
      })),
    );
  }
}
