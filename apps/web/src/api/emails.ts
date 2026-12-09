import {
  EMAIL_STATUS_GROUPS,
  type Email,
  type EmailListQuery,
  type ScheduleEmailsInput,
} from "@reachbox/shared";
import { mockEmailStore } from "@/mocks";

/**
 * Prototype implementation: same signatures the HTTP client will have, backed by
 * an in-memory store with simulated latency. Swap the bodies for `api.get/post`
 * calls (see lib/api-client.ts) when the backend is wired.
 */
export class EmailNotFoundError extends Error {
  constructor(id: string) {
    super(`Email ${id} not found`);
  }
}

const latency = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));
const countIn = (statuses: readonly string[]) =>
  mockEmailStore.filter((e) => statuses.includes(e.status)).length;

export const emailsApi = {
  async list({ status, q }: EmailListQuery): Promise<Email[]> {
    await latency();
    const statuses: readonly string[] = EMAIL_STATUS_GROUPS[status];
    const needle = q?.trim().toLowerCase();
    return mockEmailStore
      .filter((e) => statuses.includes(e.status))
      .filter(
        (e) =>
          !needle ||
          e.recipient.toLowerCase().includes(needle) ||
          e.subject.toLowerCase().includes(needle),
      )
      .toSorted((a, b) =>
        status === "scheduled"
          ? a.scheduledAt.localeCompare(b.scheduledAt)
          : b.scheduledAt.localeCompare(a.scheduledAt),
      )
      .map((e) => ({ ...e }));
  },

  async get(id: string): Promise<Email> {
    await latency(250);
    const email = mockEmailStore.find((e) => e.id === id);
    if (!email) throw new EmailNotFoundError(id);
    return { ...email };
  },

  async counts(): Promise<Record<EmailListQuery["status"], number>> {
    await latency(150);
    return {
      scheduled: countIn(EMAIL_STATUS_GROUPS.scheduled),
      sent: countIn(EMAIL_STATUS_GROUPS.sent),
    };
  },

  async setStarred(id: string, starred: boolean): Promise<void> {
    await latency(200);
    const email = mockEmailStore.find((e) => e.id === id);
    if (!email) throw new Error("Email not found");
    email.starred = starred;
  },

  async schedule(input: ScheduleEmailsInput): Promise<{ count: number }> {
    await latency(700);
    const start = new Date(input.startAt).getTime();
    input.recipients.forEach((recipient, i) => {
      const hour = Math.floor(i / input.hourlyLimit);
      const slot = i % input.hourlyLimit;
      mockEmailStore.push({
        id: crypto.randomUUID(),
        sender: input.sender,
        recipient,
        subject: input.subject,
        body: input.body,
        status: "scheduled",
        starred: false,
        attachments: input.attachments,
        scheduledAt: new Date(start + hour * 3_600_000 + slot * input.delayBetweenMs).toISOString(),
        sentAt: null,
      });
    });
    return { count: input.recipients.length };
  },
};
