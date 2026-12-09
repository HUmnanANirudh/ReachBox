import type { EmailRow } from "@reachbox/database";
import type { EmailQueue } from "@reachbox/redis";
import type { Email, EmailListQuery, EmailStatus, ScheduleEmailsInput } from "@reachbox/shared";
import type { EmailRepository } from "../repositories";

const STATUS_GROUPS: Record<EmailListQuery["status"], EmailStatus[]> = {
  scheduled: ["scheduled", "sending"],
  sent: ["sent", "failed"],
};

const toDto = (row: EmailRow): Email => ({
  id: row.id,
  recipient: row.recipient,
  subject: row.subject,
  status: row.status,
  scheduledAt: row.scheduledAt.toISOString(),
  sentAt: row.sentAt?.toISOString() ?? null,
});

export function createEmailService(deps: { repo: EmailRepository; queue: EmailQueue }) {
  const { repo } = deps;

  return {
    async list(userId: string, query: EmailListQuery): Promise<Email[]> {
      const rows = await repo.findByUserAndStatuses(userId, STATUS_GROUPS[query.status]);
      return rows.map(toDto);
    },

    // TODO: persist rows + enqueue BullMQ delayed jobs (jobId = email id for idempotency).
    async schedule(_userId: string, _input: ScheduleEmailsInput): Promise<{ count: number }> {
      throw new Error("Not implemented");
    },
  };
}

export type EmailService = ReturnType<typeof createEmailService>;
