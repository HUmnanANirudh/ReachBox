const HOUR = 3_600_000;

/** The two Redis calls this needs; Bun's RedisClient fits, and so does a test stub. */
interface Counter {
  incr(key: string): Promise<number>;
  expire(key: string, seconds: number): Promise<unknown>;
}

/**
 * Per-sender cap per clock hour, counted in Redis so it holds across every worker.
 * `take` counts one send and returns null if it's allowed, or the start of the next
 * hour window if the sender is over the cap.
 */
export function createHourlyLimit(redis: Counter, maxPerHour: number) {
  return {
    async take(sender: string, now = Date.now()): Promise<Date | null> {
      const window = Math.floor(now / HOUR);
      const key = `rate:${sender}:${window}`;
      const count = await redis.incr(key);
      // Every call, not just the first: a crash between the two calls can't leave a key forever.
      await redis.expire(key, 7200);
      return count > maxPerHour ? new Date((window + 1) * HOUR) : null;
    },
  };
}

export type HourlyLimit = ReturnType<typeof createHourlyLimit>;
