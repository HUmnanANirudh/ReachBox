import {
  and,
  desc,
  emails,
  eq,
  inArray,
  type Database,
  type NewEmailRow,
} from "@reachbox/database";
import type { EmailStatus } from "@reachbox/shared";

export function createEmailRepository(db: Database) {
  return {
    findByUserAndStatuses(userId: string, statuses: EmailStatus[]) {
      return db
        .select()
        .from(emails)
        .where(and(eq(emails.userId, userId), inArray(emails.status, statuses)))
        .orderBy(desc(emails.scheduledAt));
    },

    insertMany(rows: NewEmailRow[]) {
      return db.insert(emails).values(rows).returning();
    },
  };
}

export type EmailRepository = ReturnType<typeof createEmailRepository>;
