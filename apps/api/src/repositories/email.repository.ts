import {
  and,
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

export function createEmailRepository(db: Database) {
  return {
    findByUser(userId: string, statuses: readonly EmailStatus[], q?: string) {
      const search = q ? `%${q}%` : undefined;
      return db
        .select()
        .from(emails)
        .where(
          and(
            eq(emails.userId, userId),
            inArray(emails.status, [...statuses]),
            search ? or(ilike(emails.recipient, search), ilike(emails.subject, search)) : undefined,
          ),
        )
        .orderBy(desc(emails.scheduledAt));
    },

    insertMany(rows: NewEmailRow[]) {
      return db.insert(emails).values(rows).returning();
    },
  };
}

export type EmailRepository = ReturnType<typeof createEmailRepository>;
