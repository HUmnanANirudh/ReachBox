import type { EmailRow } from "@reachbox/database";
import { enqueueEmails, type EmailQueue } from "@reachbox/redis";
import {
  EMAIL_STATUS_GROUPS,
  MAX_ATTACHMENT_BYTES,
  sendTimeAt,
  type Attachment,
  type Email,
  type EmailCounts,
  type EmailListQuery,
  type Paginated,
  type ScheduleEmailsInput,
  type UpdateEmailInput,
} from "@reachbox/shared";
import { HttpError } from "../lib";
import type { EmailRepository, SearchRepository } from "../repositories";

const toDto = (row: EmailRow): Email => ({
  id: row.id,
  sender: row.sender,
  recipient: row.recipient,
  subject: row.subject,
  body: row.body,
  status: row.status,
  starred: row.starred,
  attachments: row.attachments,
  scheduledAt: row.scheduledAt.toISOString(),
  sentAt: row.sentAt?.toISOString() ?? null,
});

const notFound = () => new HttpError(404, "Email not found");

export function createEmailService(deps: {
  repo: EmailRepository;
  queue: EmailQueue;
  /** Mailboxes the worker can send from (SMTP_SENDERS). */
  senders: readonly string[];
  /** Elasticsearch, when configured; otherwise search runs in Postgres. */
  search?: SearchRepository;
}) {
  const { repo, queue, senders, search } = deps;

  /** Keeps the index in step after a write. The rows are saved either way, so a failure here is logged, not thrown. */
  const reindex = (rows: EmailRow[]) =>
    search?.index(rows).catch((error) => console.error("search index failed:", error));

  /** Matching ids from the search index, or undefined to search in Postgres instead. */
  const searchIds = (userId: string, q: string | undefined) =>
    q && search
      ? search.find(userId, q).catch((error) => {
          console.error("search failed, using Postgres:", error);
          return undefined;
        })
      : undefined;

  /** The stored metadata for the client's list; every file must be this user's upload. */
  async function ownedAttachments(userId: string, list: Attachment[]) {
    const ids = list.flatMap((a) => (a.id ? [a.id] : []));
    if (ids.length !== list.length) throw new HttpError(400, "Upload each attachment first");
    if (!ids.length) return [];
    const found = await repo.findAttachments(userId, ids);
    return ids.map((id) => {
      const file = found.find((f) => f.id === id);
      if (!file) throw new HttpError(400, "An attachment wasn't found");
      return file;
    });
  }

  return {
    senders: () => [...senders],

    upload(userId: string, file: { name: string; contentType: string; content: Uint8Array }) {
      if (!file.name) throw new HttpError(400, "Name the file (X-File-Name header)");
      if (!file.content.byteLength) throw new HttpError(400, "The file is empty");
      if (file.content.byteLength > MAX_ATTACHMENT_BYTES) {
        throw new HttpError(413, "Each attachment must be 10 MB or smaller");
      }
      return repo.saveAttachment({ userId, ...file, size: file.content.byteLength });
    },

    async list(userId: string, query: EmailListQuery): Promise<Paginated<Email>> {
      const statuses =
        query.status === "sent" && query.outcome
          ? [query.outcome]
          : EMAIL_STATUS_GROUPS[query.status];
      const filter = {
        statuses,
        q: query.q,
        ids: await searchIds(userId, query.q),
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
      const files = await ownedAttachments(userId, input.attachments);
      const start = new Date(input.startAt);
      const rows = await repo.insertMany(
        input.recipients.map((recipient, i) => ({
          userId,
          sender: input.sender,
          recipient,
          subject: input.subject,
          body: input.body,
          attachments: files,
          scheduledAt: sendTimeAt(i, start, input.delayBetweenMs, input.hourlyLimit),
        })),
      );
      await enqueueEmails(queue, rows);
      await reindex(rows);
      return { count: rows.length };
    },

    async update(userId: string, id: string, input: UpdateEmailInput): Promise<Email> {
      const row = await repo.updateScheduled(userId, id, {
        subject: input.subject,
        body: input.body,
        scheduledAt: new Date(input.scheduledAt),
        attachments: await ownedAttachments(userId, input.attachments),
      });
      if (!row) {
        if (!(await repo.findOwned(userId, id))) throw notFound();
        throw new HttpError(409, "This email already started sending");
      }
      await reindex([row]);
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
