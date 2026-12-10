import { DelayedError, UnrecoverableError, type Job } from "@reachbox/redis";
import { getTestMessageUrl, type Transporter } from "nodemailer";
import type { EmailJobData } from "@reachbox/shared";
import { CLAIM_TIMEOUT_MS, type EmailRepository } from "../repositories";
import type { HourlyLimit } from "./hourly-limit";
import type { LimitAlert } from "./limit-alert";

/** Hands the job back to BullMQ to run again at `at`; the job isn't failed or retried. */
async function delayUntil(job: Job, token: string | undefined, at: Date): Promise<never> {
  await job.moveToDelayed(at.getTime(), token);
  throw new DelayedError();
}

/**
 * One BullMQ job = one email. Postgres decides: the row is claimed atomically
 * (scheduled + due -> sending), so a duplicate job, a retry after a crash, or a second
 * worker can never send the same email twice.
 */
export function createSendEmail(deps: {
  repo: EmailRepository;
  hourlyLimit: HourlyLimit;
  transports: ReadonlyMap<string, Transporter>;
  limitAlert?: LimitAlert;
}) {
  const { repo, hourlyLimit, transports, limitAlert } = deps;

  return async (job: Job<EmailJobData>, token?: string) => {
    const { emailId } = job.data;
    const email = await repo.claim(emailId);
    if (!email) {
      const row = await repo.findById(emailId);
      // Still waiting but not due: it was edited or rate-limited to a later time.
      if (row?.status === "scheduled") return delayUntil(job, token, row.scheduledAt);
      // Another worker is sending it. Check back once that claim would count as abandoned.
      if (row?.status === "sending" && row.claimedAt) {
        return delayUntil(job, token, new Date(row.claimedAt.getTime() + CLAIM_TIMEOUT_MS));
      }
      return; // sent, failed or gone
    }

    const transport = transports.get(email.sender);
    if (!transport) {
      await repo.markFailed(email.id, `No SMTP credentials for ${email.sender}`);
      throw new UnrecoverableError(`No SMTP credentials for ${email.sender}`);
    }

    // Over the sender's hourly cap: move to the next hour window, never drop it.
    const nextWindow = await hourlyLimit.take(email.sender);
    if (nextWindow) {
      await repo.release(email.id, nextWindow);
      // Best effort and off the send path: a Slack outage must not hold up the queue.
      limitAlert?.(email, nextWindow).catch((e) => console.error("slack alert failed:", e));
      return delayUntil(job, token, nextWindow);
    }

    try {
      const files = await repo.attachmentFiles(email.attachments.map((a) => a.id));
      const info = await transport.sendMail({
        from: email.sender,
        to: email.recipient,
        subject: email.subject,
        html: email.body,
        attachments: files.map((f) => ({
          filename: f.name,
          content: Buffer.from(f.content),
          contentType: f.contentType,
        })),
      });
      await repo.markSent(email.id);
      const preview = getTestMessageUrl(info);
      console.log(`sent ${email.id} to ${email.recipient}${preview ? ` · ${preview}` : ""}`);
    } catch (error) {
      const lastAttempt = job.attemptsMade + 1 >= (job.opts.attempts ?? 1);
      if (lastAttempt) await repo.markFailed(email.id, String(error));
      else await repo.release(email.id); // BullMQ retries with backoff; the claim succeeds again
      throw error;
    }
  };
}
