import {
  and,
  asc,
  attachments,
  desc,
  emails,
  eq,
  gt,
  ilike,
  inArray,
  lte,
  or,
  sql,
  type Database,
  type NewEmailRow,
} from "@reachbox/database";
import type { EmailStatus } from "@reachbox/shared";

export interface EmailPageFilter {
  statuses: readonly EmailStatus[];
  q?: string;
  /** Matches found by the search index; used instead of `q` when present. */
  ids?: string[];
  starred?: boolean;
  newestFirst: boolean;
  limit: number;
  offset: number;
}

/**
 * A claim older than this belongs to a worker that died mid-send, and may be taken over.
 * Longer than any real send: nodemailer gives up on a stuck socket after 10 minutes.
 */
export const CLAIM_TIMEOUT_MS = 15 * 60_000;

const owned = (userId: string, id: string) => and(eq(emails.userId, userId), eq(emails.id, id));

export function createEmailRepository(db: Database) {
  return {
    // ---- API (always scoped to the signed-in user) ----

    /** One page of a user's emails plus the total matching count, for pagination. */
    async findPage(userId: string, filter: EmailPageFilter) {
      // Escape LIKE wildcards so "50%" or "first_name" match literally.
      const search = filter.q ? `%${filter.q.replace(/[\\%_]/g, "\\$&")}%` : undefined;
      const where = and(
        eq(emails.userId, userId),
        inArray(emails.status, [...filter.statuses]),
        filter.starred === undefined ? undefined : eq(emails.starred, filter.starred),
        filter.ids
          ? inArray(emails.id, filter.ids)
          : search
            ? or(ilike(emails.recipient, search), ilike(emails.subject, search))
            : undefined,
      );
      const [rows, total] = await Promise.all([
        db
          .select()
          .from(emails)
          .where(where)
          .orderBy(filter.newestFirst ? desc(emails.scheduledAt) : asc(emails.scheduledAt))
          .limit(filter.limit)
          .offset(filter.offset),
        db.$count(emails, where),
      ]);
      return { rows, total };
    },

    async findOwned(userId: string, id: string) {
      const [row] = await db.select().from(emails).where(owned(userId, id));
      return row;
    },

    countByStatus(userId: string) {
      return db
        .select({ status: emails.status, count: sql<number>`count(*)::int` })
        .from(emails)
        .where(eq(emails.userId, userId))
        .groupBy(emails.status);
    },

    /** One transaction; chunked to stay under Postgres's bind-parameter limit. */
    insertMany(rows: NewEmailRow[]) {
      return db.transaction(async (tx) => {
        const inserted = [];
        for (let i = 0; i < rows.length; i += 1000) {
          inserted.push(
            ...(await tx
              .insert(emails)
              .values(rows.slice(i, i + 1000))
              .returning()),
          );
        }
        return inserted;
      });
    },

    async saveAttachment(row: typeof attachments.$inferInsert) {
      const [saved] = await db.insert(attachments).values(row).returning({
        id: attachments.id,
        name: attachments.name,
        size: attachments.size,
        contentType: attachments.contentType,
      });
      return saved!;
    },

    /** Metadata of the user's own uploads among `ids`; missing or foreign ids are left out. */
    findAttachments(userId: string, ids: string[]) {
      return db
        .select({
          id: attachments.id,
          name: attachments.name,
          size: attachments.size,
          contentType: attachments.contentType,
        })
        .from(attachments)
        .where(and(eq(attachments.userId, userId), inArray(attachments.id, ids)));
    },

    async setStarred(userId: string, id: string, starred: boolean) {
      const [row] = await db
        .update(emails)
        .set({ starred })
        .where(owned(userId, id))
        .returning({ id: emails.id });
      return row;
    },

    /** Only while still "scheduled": the status check and the write are one statement. */
    async updateScheduled(
      userId: string,
      id: string,
      patch: Pick<NewEmailRow, "subject" | "body" | "scheduledAt" | "attachments">,
    ) {
      const [row] = await db
        .update(emails)
        .set(patch)
        .where(and(owned(userId, id), eq(emails.status, "scheduled")))
        .returning();
      return row;
    },

    /** Every email's searchable text, a chunk at a time, for filling a new search index. */
    async *searchDocs() {
      for (let after = ""; ;) {
        const chunk = await db
          .select({
            id: emails.id,
            userId: emails.userId,
            recipient: emails.recipient,
            subject: emails.subject,
          })
          .from(emails)
          .where(after ? gt(emails.id, after) : undefined)
          .orderBy(asc(emails.id))
          .limit(1000);
        if (!chunk.length) return;
        yield chunk;
        after = chunk.at(-1)!.id;
      }
    },

    // ---- Worker ----

    /**
     * Atomically takes a due email for sending. Returns nothing if another worker has
     * it, it already went out, or it was moved later (edited or rate-limited). A claim
     * past CLAIM_TIMEOUT_MS was abandoned by a crashed worker and is taken over.
     */
    async claim(id: string) {
      const [row] = await db
        .update(emails)
        .set({ status: "sending", attempts: sql`${emails.attempts} + 1`, claimedAt: sql`now()` })
        .where(
          and(
            eq(emails.id, id),
            lte(emails.scheduledAt, sql`now()`),
            or(
              eq(emails.status, "scheduled"),
              and(
                eq(emails.status, "sending"),
                lte(
                  emails.claimedAt,
                  sql`now() - make_interval(secs => ${CLAIM_TIMEOUT_MS / 1000})`,
                ),
              ),
            ),
          ),
        )
        .returning();
      return row;
    },

    /** File bytes for sending, in the order the email lists them. */
    async attachmentFiles(ids: string[]) {
      if (!ids.length) return [];
      const rows = await db.select().from(attachments).where(inArray(attachments.id, ids));
      return ids.flatMap((id) => rows.filter((r) => r.id === id));
    },

    async findById(id: string) {
      const [row] = await db.select().from(emails).where(eq(emails.id, id));
      return row;
    },

    /** Puts a claimed email back in the queue's hands, optionally at a new time. */
    release(id: string, scheduledAt?: Date) {
      return db.update(emails).set({ status: "scheduled", scheduledAt }).where(eq(emails.id, id));
    },

    markSent(id: string) {
      return db
        .update(emails)
        .set({ status: "sent", sentAt: new Date(), error: null })
        .where(eq(emails.id, id));
    },

    markFailed(id: string, error: string) {
      return db.update(emails).set({ status: "failed", error }).where(eq(emails.id, id));
    },

    /** Everything not finished, for re-enqueueing on worker start. */
    findUnfinished() {
      return db
        .select({ id: emails.id, scheduledAt: emails.scheduledAt })
        .from(emails)
        .where(inArray(emails.status, ["scheduled", "sending"]));
    },
  };
}

export type EmailRepository = ReturnType<typeof createEmailRepository>;
