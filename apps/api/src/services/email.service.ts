import type { EmailRow } from "@reachbox/database";
import type { EmailQueue } from "@reachbox/redis";
import { EMAIL_STATUS_GROUPS } from "@reachbox/shared";
import type { Email, EmailListQuery, ScheduleEmailsInput } from "@reachbox/shared";
import type { EmailRepository } from "../repositories";

const toDto = (row: EmailRow): Email => ({
  id: row.id,
  sender: row.sender,
  recipient: row.recipient,
  subject: row.subject,
  body: row.body,
  status: row.status,
  starred: row.starred,
  // TODO: attachments need object storage; none are persisted yet.
  attachments: [],
  scheduledAt: row.scheduledAt.toISOString(),
  sentAt: row.sentAt?.toISOString() ?? null,
});

export function createEmailService(deps: { repo: EmailRepository; queue: EmailQueue }) {
  const { repo } = deps;

  return {
    async list(userId: string, query: EmailListQuery): Promise<Email[]> {
      const rows = await repo.findByUser(userId, EMAIL_STATUS_GROUPS[query.status], query.q);
      return rows.map(toDto);
    },

    // TODO: persist rows + enqueue BullMQ delayed jobs (jobId = email id for idempotency).
    async schedule(_userId: string, _input: ScheduleEmailsInput): Promise<{ count: number }> {
      throw new Error("Not implemented");
    },
  };
}

export type EmailService = ReturnType<typeof createEmailService>;
