import {
  and,
  asc,
  desc,
  emails,
  eq,
  ilike,
  inArray,
  or,
  type Database,
  type NewEmailRow,
} from "@reachbox/database";
import type { EmailStatus } from "@reachbox/shared";

export interface EmailPageFilter {
  statuses: readonly EmailStatus[];
  q?: string;
  starred?: boolean;
  newestFirst: boolean;
  limit: number;
  offset: number;
}

export function createEmailRepository(db: Database) {
  return {
    /** One page of a user's emails plus the total matching count, for pagination. */
    async findPage(userId: string, filter: EmailPageFilter) {
      const search = filter.q ? `%${filter.q}%` : undefined;
      const where = and(
        eq(emails.userId, userId),
        inArray(emails.status, [...filter.statuses]),
        filter.starred === undefined ? undefined : eq(emails.starred, filter.starred),
        search ? or(ilike(emails.recipient, search), ilike(emails.subject, search)) : undefined,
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

    insertMany(rows: NewEmailRow[]) {
      return db.insert(emails).values(rows).returning();
    },
  };
}

export type EmailRepository = ReturnType<typeof createEmailRepository>;
