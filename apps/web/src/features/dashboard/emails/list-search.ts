import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZES,
  SENT_OUTCOMES,
  type EmailListQuery,
  type EmailView,
  type SentOutcome,
} from "@reachbox/shared";

export const LIST_PATHS = { scheduled: "/scheduled", sent: "/sent" } as const;
export type ListPath = (typeof LIST_PATHS)[EmailView];

/**
 * List state lives in the URL so back/forward, refresh and shared links keep it.
 * Defaults are left out of the URL: ?page=1 or ?size=5 never appear.
 *
 * Hand-written rather than zod on purpose: the router runs these in the entry chunk,
 * and zod there would ship to every page, the landing page included. Bad values are
 * dropped, never thrown.
 */
export interface ListSearch {
  q?: string;
  starred?: true;
  page?: number;
  size?: number;
  outcome?: SentOutcome;
}

export function parseListSearch(raw: Record<string, unknown>): ListSearch {
  const q = typeof raw.q === "string" ? raw.q.trim().slice(0, 200) : "";
  const page = raw.page;
  const size = raw.size;
  return {
    q: q || undefined,
    starred: raw.starred === true ? true : undefined,
    page: Number.isInteger(page) && (page as number) >= 2 ? (page as number) : undefined,
    size: (PAGE_SIZES as readonly unknown[]).includes(size) ? (size as number) : undefined,
  };
}

export function parseSentSearch(raw: Record<string, unknown>): ListSearch {
  const outcome = (SENT_OUTCOMES as readonly unknown[]).includes(raw.outcome)
    ? (raw.outcome as SentOutcome)
    : undefined;
  return { ...parseListSearch(raw), outcome };
}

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
