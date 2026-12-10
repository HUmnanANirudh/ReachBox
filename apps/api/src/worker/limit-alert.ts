/** The one Redis call this needs; Bun's RedisClient fits, and so does a test stub. */
interface Flags {
  send(command: string, args: string[]): Promise<unknown>;
}

/**
 * Tells the email's owner on Slack that a sender hit its hourly cap, at most once per
 * user, sender and hour window (a Redis SET NX flag), however many emails were moved.
 */
export function createLimitAlert(deps: {
  redis: Flags;
  findWebhook: (userId: string) => Promise<string | undefined>;
  post?: (url: string, init: RequestInit) => Promise<Response>;
}) {
  const { redis, findWebhook, post = fetch } = deps;
  return async (email: { userId: string; sender: string }, resumesAt: Date) => {
    const key = `notified:${email.userId}:${email.sender}:${resumesAt.getTime()}`;
    if ((await redis.send("SET", [key, "1", "NX", "EX", "3600"])) !== "OK") return;
    const url = await findWebhook(email.userId);
    if (!url) return;
    const at = Math.floor(resumesAt.getTime() / 1000);
    // <!date^…> renders in each reader's own time zone.
    const text = `:hourglass_flowing_sand: *${email.sender}* reached its hourly sending limit. The rest of its emails resume at <!date^${at}^{time}|${resumesAt.toISOString()}>; nothing was dropped.`;
    const res = await post(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error(`Slack webhook answered ${res.status}`);
  };
}

export type LimitAlert = ReturnType<typeof createLimitAlert>;
