import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZES,
  sentOutcomeSchema,
  type EmailListQuery,
} from "@reachbox/shared";
import { z } from "zod";

/**
 * List state lives in the URL so back/forward, refresh and shared links keep it.
 * Defaults are left out of the URL: ?page=1 or ?size=5 never appear.
 */
export const listSearchSchema = z.object({
  q: z.string().trim().max(200).optional().catch(undefined),
  starred: z.literal(true).optional().catch(undefined),
  page: z.number().int().min(2).optional().catch(undefined),
  size: z
    .number()
    .refine((n) => (PAGE_SIZES as readonly number[]).includes(n))
    .optional()
    .catch(undefined),
});

export const sentSearchSchema = listSearchSchema.extend({
  outcome: sentOutcomeSchema.optional().catch(undefined),
});

export type ListSearch = z.infer<typeof sentSearchSchema>;

export function toListQuery(view: EmailListQuery["status"], search: ListSearch): EmailListQuery {
  return {
    status: view,
    q: search.q,
    starred: search.starred,
    outcome: view === "sent" ? search.outcome : undefined,
    page: search.page ?? 1,
    pageSize: search.size ?? DEFAULT_PAGE_SIZE,
  };
}

/** Number of narrowing filters (search excluded), for the filter button badge. */
export function activeFilterCount(search: ListSearch): number {
  return Number(!!search.starred) + Number(!!search.outcome);
}
