import {
  Alert02Icon,
  Clock01Icon,
  FilterHorizontalIcon,
  PencilEdit02Icon,
  Search01Icon,
  SentIcon,
} from "@hugeicons/core-free-icons";
import { DEFAULT_PAGE_SIZE, type EmailView } from "@reachbox/shared";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Button, buttonStyles, Icon } from "@/components";
import { useEmails } from "@/hooks";
import { EmailTable, EmailTableSkeleton } from "./email-table";
import { EmptyState } from "./empty-state";
import { activeFilterCount, toListQuery, type ListSearch } from "./list-search";
import { Pagination } from "./pagination";

const titles: Record<EmailView, string> = { scheduled: "Scheduled", sent: "Sent" };
const paths = { scheduled: "/scheduled", sent: "/sent" } as const;

export function EmailListPage({ view }: { view: EmailView }) {
  const search: ListSearch = useSearch({ strict: false });
  const navigate = useNavigate();
  const query = toListQuery(view, search);
  const { data, isPending, isError, isPlaceholderData, refetch } = useEmails(query);

  const setSearch = (patch: Partial<ListSearch>) =>
    navigate({ to: paths[view], search: { ...search, ...patch } });
  const filtered = activeFilterCount(search) > 0;

  return (
    <div className="flex h-full flex-col">
      <header className="shrink-0 px-6 pt-6 pb-3">
        <h1 className="text-xl font-semibold tracking-[-0.02em] text-zinc-900">{titles[view]}</h1>
      </header>

      {/* Only the rows scroll; the column header sticks and pagination stays put. */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3">
        {isPending ? (
          <EmailTableSkeleton view={view} rows={query.pageSize} />
        ) : isError ? (
          <EmptyState
            icon={Alert02Icon}
            title="Couldn't load emails"
            description="Check your connection and try again."
            action={
              <Button variant="secondary" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        ) : data.items.length > 0 ? (
          <EmailTable view={view} emails={data.items} query={search.q} stale={isPlaceholderData} />
        ) : search.q || filtered ? (
          <EmptyState
            icon={search.q ? Search01Icon : FilterHorizontalIcon}
            title={search.q ? `No results for “${search.q}”` : "No emails match these filters"}
            description={
              search.q
                ? "Search matches recipient addresses and subjects."
                : "Try removing a filter to see more emails."
            }
            action={
              <Button
                variant="secondary"
                onClick={() => navigate({ to: paths[view], search: { size: search.size } })}
              >
                {search.q && filtered
                  ? "Clear search and filters"
                  : search.q
                    ? "Clear search"
                    : "Clear filters"}
              </Button>
            }
          />
        ) : view === "scheduled" ? (
          <EmptyState
            icon={Clock01Icon}
            title="Nothing scheduled"
            description="Compose an email, upload your leads and pick a start time. They'll queue here."
            action={
              <Link to="/compose" className={buttonStyles()}>
                <Icon icon={PencilEdit02Icon} />
                Compose email
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={SentIcon}
            title="No emails sent yet"
            description="Emails appear here once they go out, along with any that failed."
          />
        )}
      </div>

      {/* h-16 matches the sidebar profile so both top borders line up. */}
      {data && data.total > 0 && (
        <footer className="flex h-16 shrink-0 items-center border-t border-zinc-200 px-4 md:px-6">
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            onPageChange={(page) => setSearch({ page: page > 1 ? page : undefined })}
            onPageSizeChange={(size) =>
              setSearch({ size: size === DEFAULT_PAGE_SIZE ? undefined : size, page: undefined })
            }
          />
        </footer>
      )}
    </div>
  );
}
