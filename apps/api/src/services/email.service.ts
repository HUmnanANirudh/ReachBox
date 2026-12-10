import type { EmailRow } from "@reachbox/database";
import { enqueueEmails, type EmailQueue } from "@reachbox/redis";
import {
  EMAIL_STATUS_GROUPS,
  sendTimeAt,
  type Email,
  type EmailCounts,
  type EmailListQuery,
  type Paginated,
  type ScheduleEmailsInput,
  type UpdateEmailInput,
} from "@reachbox/shared";
import { HttpError } from "../lib";
import type { EmailRepository } from "../repositories";

const toDto = (row: EmailRow): Email => ({
  id: row.id,
  sender: row.sender,
  recipient: row.recipient,
  subject: row.subject,
  body: row.body,
  status: row.status,
  starred: row.starred,
  // shortcut: attachments need object storage, so none are persisted yet; add a bucket when uploads land.
  attachments: [],
  scheduledAt: row.scheduledAt.toISOString(),
  sentAt: row.sentAt?.toISOString() ?? null,
});

const notFound = () => new HttpError(404, "Email not found");

export function createEmailService(deps: {
  repo: EmailRepository;
  queue: EmailQueue;
  /** Mailboxes the worker can send from (SMTP_SENDERS). */
  senders: readonly string[];
}) {
  const { repo, queue, senders } = deps;

  return {
    senders: () => [...senders],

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

    async get(userId: string, id: string): Promise<Email> {
      const row = await repo.findOwned(userId, id);
      if (!row) throw notFound();
      return toDto(row);
    },

    async counts(userId: string): Promise<EmailCounts> {
      const rows = await repo.countByStatus(userId);
      const sum = (statuses: readonly string[]) =>
        rows.filter((r) => statuses.includes(r.status)).reduce((n, r) => n + r.count, 0);
      return {
        scheduled: sum(EMAIL_STATUS_GROUPS.scheduled),
        sent: sum(EMAIL_STATUS_GROUPS.sent),
      };
    },

    async setStarred(userId: string, id: string, starred: boolean) {
      if (!(await repo.setStarred(userId, id, starred))) throw notFound();
    },

    /**
     * Rows first, then jobs. If enqueueing fails midway, the rows stay "scheduled" and
     * the worker's startup reconciliation enqueues them, so nothing is lost.
     */
    async schedule(userId: string, input: ScheduleEmailsInput): Promise<{ count: number }> {
      if (!senders.includes(input.sender)) {
        throw new HttpError(400, "Validation failed", {
          fieldErrors: { sender: ["This mailbox isn't set up for sending"] },
        });
      }
      const start = new Date(input.startAt);
      const rows = await repo.insertMany(
        input.recipients.map((recipient, i) => ({
          userId,
          sender: input.sender,
          recipient,
          subject: input.subject,
          body: input.body,
          scheduledAt: sendTimeAt(i, start, input.delayBetweenMs, input.hourlyLimit),
        })),
      );
      await enqueueEmails(queue, rows);
      return { count: rows.length };
    },

    async update(userId: string, id: string, input: UpdateEmailInput): Promise<Email> {
      const row = await repo.updateScheduled(userId, id, {
        subject: input.subject,
        body: input.body,
        scheduledAt: new Date(input.scheduledAt),
      });
      if (!row) {
        if (!(await repo.findOwned(userId, id))) throw notFound();
        throw new HttpError(409, "This email already started sending");
      }
      // Move the waiting job to the new time. If it already fired, the worker sees the
      // row isn't due yet and re-delays it, so the row is what counts either way.
      const job = await queue.getJob(id);
      if (!job) await enqueueEmails(queue, [row]);
      else if (await job.isDelayed()) {
        await job.changeDelay(Math.max(0, row.scheduledAt.getTime() - Date.now()));
      }
      return toDto(row);
    },
  };
}

export type EmailService = ReturnType<typeof createEmailService>;
