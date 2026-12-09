import {
  Alert02Icon,
  Clock01Icon,
  PencilEdit02Icon,
  Search01Icon,
  SentIcon,
} from "@hugeicons/core-free-icons";
import type { EmailView } from "@reachbox/shared";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { Button, buttonStyles, Icon } from "@/components";
import { useEmails } from "@/hooks";
import { pluralize } from "@/lib";
import { EmailTable, EmailTableSkeleton } from "./email-table";
import { EmptyState } from "./empty-state";

const copy: Record<EmailView, { title: string; description: string }> = {
  scheduled: {
    title: "Scheduled",
    description: "Queued emails, next to send first.",
  },
  sent: {
    title: "Sent",
    description: "Delivered and failed emails, most recent first.",
  },
};

export function EmailListPage({ view }: { view: EmailView }) {
  const { q } = useSearch({ strict: false });
  const navigate = useNavigate();
  const {
    data: emails,
    isPending,
    isError,
    isPlaceholderData,
    refetch,
  } = useEmails({
    status: view,
    q,
  });

  return (
    <div className="flex min-h-full flex-col">
      <header className="flex items-end justify-between gap-4 px-6 pt-8 pb-4">
        <div>
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-zinc-900">
            {copy[view].title}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            {emails ? `${pluralize(emails.length, "email")} · ` : ""}
            {copy[view].description}
          </p>
        </div>
      </header>

      <div className="px-3">
        {isPending ? (
          <EmailTableSkeleton view={view} />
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
        ) : emails.length > 0 ? (
          <EmailTable view={view} emails={emails} query={q} stale={isPlaceholderData} />
        ) : q ? (
          <EmptyState
            icon={Search01Icon}
            title={`No results for “${q}”`}
            description="Search matches recipient addresses and subjects."
            action={
              <Button
                variant="secondary"
                onClick={() => navigate({ to: ".", search: { q: undefined } })}
              >
                Clear search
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
    </div>
  );
}
