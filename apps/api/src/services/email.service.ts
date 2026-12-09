import type { EmailRow } from "@reachbox/database";
import type { EmailQueue } from "@reachbox/redis";
import { EMAIL_STATUS_GROUPS } from "@reachbox/shared";
import type { Email, EmailListQuery, Paginated, ScheduleEmailsInput } from "@reachbox/shared";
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
    async list(userId: string, query: EmailListQuery): Promise<Paginated<Email>> {
      const statuses =
        query.status === "sent" && query.outcome
          ? [query.outcome]
          : EMAIL_STATUS_GROUPS[query.status];
      const filter = {
        statuses,
        q: query.q,
        starred: query.starred,
        newestFirst: query.status === "sent",
        limit: query.pageSize,
      };
      let page = query.page;
      let { rows, total } = await repo.findPage(userId, {
        ...filter,
        offset: (page - 1) * query.pageSize,
      });
      // Asked for a page past the end (e.g. after filtering): serve the last one instead.
      const lastPage = Math.max(1, Math.ceil(total / query.pageSize));
      if (page > lastPage) {
        page = lastPage;
        ({ rows, total } = await repo.findPage(userId, {
          ...filter,
          offset: (page - 1) * query.pageSize,
        }));
      }
      return { items: rows.map(toDto), total, page, pageSize: query.pageSize };
    },

    // TODO: persist rows + enqueue BullMQ delayed jobs (jobId = email id for idempotency).
    async schedule(_userId: string, _input: ScheduleEmailsInput): Promise<{ count: number }> {
      throw new Error("Not implemented");
    },
  };
}

export type EmailService = ReturnType<typeof createEmailService>;
