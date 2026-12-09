const HOUR = 3_600_000;

/**
 * When the `index`th email of a campaign goes out: one every `delayMs`, at most
 * `hourlyLimit` per hour window (fewer if the delay can't fit that many), and
 * the overflow moves to the next hour. The one rule for the scheduler, the mock
 * and the compose estimate.
 */
export function sendTimeAt(index: number, start: Date, delayMs: number, hourlyLimit: number): Date {
  const perHour = Math.max(
    1,
    Math.min(hourlyLimit, delayMs > 0 ? Math.floor(HOUR / delayMs) : hourlyLimit),
  );
  const hour = Math.floor(index / perHour);
  return new Date(start.getTime() + hour * HOUR + (index % perHour) * delayMs);
}
