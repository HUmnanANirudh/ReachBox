export interface Pacing {
  perHour: number;
  lastSendAt: Date;
}

/**
 * Mirrors how the scheduler spreads a campaign: one email every `delayMs`,
 * at most `hourlyLimit` per hour window; overflow moves to the next hour.
 */
export function estimatePacing(
  count: number,
  start: Date,
  delayMs: number,
  hourlyLimit: number,
): Pacing {
  const perHour = Math.max(
    1,
    Math.min(hourlyLimit, delayMs > 0 ? Math.floor(3_600_000 / delayMs) : hourlyLimit),
  );
  const last = Math.max(0, count - 1);
  const hours = Math.floor(last / perHour);
  const offset = (last % perHour) * delayMs;
  return { perHour, lastSendAt: new Date(start.getTime() + hours * 3_600_000 + offset) };
}
