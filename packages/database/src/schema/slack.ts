import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

/** One Slack incoming webhook per user, from "Connect Slack"; hourly-limit alerts post to it. */
export const slackConnections = pgTable("slack_connections", {
  userId: text().primaryKey(),
  webhookUrl: text().notNull(),
  channel: text().notNull(),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
