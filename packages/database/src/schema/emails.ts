import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const emailStatus = pgEnum("email_status", ["scheduled", "sending", "sent", "failed"]);

export const emails = pgTable(
  "emails",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** Neon Auth user id (neon_auth.user.id) */
    userId: text().notNull(),
    sender: text().notNull(),
    recipient: text().notNull(),
    subject: text().notNull(),
    body: text().notNull(),
    status: emailStatus().notNull().default("scheduled"),
    starred: boolean().notNull().default(false),
    scheduledAt: timestamp({ withTimezone: true }).notNull(),
    sentAt: timestamp({ withTimezone: true }),
    attempts: integer().notNull().default(0),
    /** When a worker took it for sending; lets a crashed worker's rows be reclaimed. */
    claimedAt: timestamp({ withTimezone: true }),
    error: text(),
    /** Metadata of the files to attach; the bytes live in the attachments table. */
    attachments: jsonb()
      .$type<{ id: string; name: string; size: number; contentType: string }[]>()
      .notNull()
      .default([]),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("emails_user_status_idx").on(t.userId, t.status),
    index("emails_scheduled_at_idx").on(t.scheduledAt),
  ],
);

export type EmailRow = typeof emails.$inferSelect;
export type NewEmailRow = typeof emails.$inferInsert;
