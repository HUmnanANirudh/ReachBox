// Plain values with no zod import, so a page that needs only these doesn't pull in zod.

export const MAX_ATTACHMENTS = 10;
/** Caps one campaign so a single request stays one bounded transaction. */
export const MAX_RECIPIENTS = 10_000;
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

export const PAGE_SIZES = [5, 10, 20, 50] as const;
export const DEFAULT_PAGE_SIZE = 5;

/** Values for narrowing the Sent view to delivered or failed emails. */
export const SENT_OUTCOMES = ["sent", "failed"] as const;
