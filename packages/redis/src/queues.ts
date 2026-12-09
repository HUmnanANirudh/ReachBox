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
  