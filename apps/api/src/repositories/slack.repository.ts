import { eq, slackConnections, type Database } from "@reachbox/database";

export function createSlackRepository(db: Database) {
  return {
    async find(userId: string) {
      const [row] = await db
        .select()
        .from(slackConnections)
        .where(eq(slackConnections.userId, userId));
      return row;
    },

    save(userId: string, webhookUrl: string, channel: string) {
      return db
        .insert(slackConnections)
        .values({ userId, webhookUrl, channel })
        .onConflictDoUpdate({ target: slackConnections.userId, set: { webhookUrl, channel } });
    },

    remove(userId: string) {
      return db.delete(slackConnections).where(eq(slackConnections.userId, userId));
    },
  };
}

export type SlackRepository = ReturnType<typeof createSlackRepository>;
