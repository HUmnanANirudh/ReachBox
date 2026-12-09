import type { Email, EmailView } from "@reachbox/shared";
import { PencilEdit02Icon, StarIcon } from "@hugeicons/core-free-icons";
import { Link } from "@tanstack/react-router";
import { Icon, Skeleton } from "@/components";
import { cn, formatSendTime, htmlToText } from "@/lib";
import { Highlight } from "./highlight";
import { StarButton } from "./star-button";
import { StatusBadge } from "./status-badge";

interface EmailTableProps {
  view: EmailView;
  emails: Email[];
  query?: string;
  /** Dim rows while a new result set loads in the background. */
  stale?: boolean;
  /** Static rendering (landing page preview): no star toggles. */
  readOnly?: boolean;
}

const cell = "px-3 py-0 align-middle";

function timeOf(email: Email, view: EmailView) {
  return view === "sent" ? (email.sentAt ?? email.scheduledAt) : email.scheduledAt;
}

export function EmailTable({ view, emails, query, stale, readOnly }: EmailTableProps) {
  return (
    <table
      className={cn("w-full table-fixed text-sm transition-opacity", stale && "opacity-60")}
      aria-busy={stale}
    >
      <TableHead view={view} />
      <tbody>
        {emails.map((email) => (
          <tr
            key={email.id}
            className={cn(
              "group relative h-14 border-b border-zinc-100 transition-colors sm:h-12",
              !readOnly && "cursor-pointer hover:bg-zinc-50/80",
            )}
          >
            {/* Above the row-wide link so starring doesn't open the email. */}
            <td className={cn(cell, "relative z-10 w-11 pl-2")}>
              {readOnly ? (
                <span className="grid size-7 place-items-center text-zinc-400">
                  <Icon
                    icon={StarIcon}
                    fill={email.starred ? "#fbbf24" : "none"}
                    className={email.starred ? "text-amber-400" : undefined}
                  />
                </span>
              ) : (
                <StarButton id={email.id} starred={email.starred} />
              )}
            </td>
            <td className={cn(cell, "truncate sm:w-[28%]")}>
              {readOnly ? (
                <span className="font-medium text-zinc-900">{email.recipient}</span>
              ) : (
                // The link covers the whole row (after:inset-0), so any click opens the email.
                <Link
                  to={view === "sent" ? "/sent/$emailId" : "/scheduled/$emailId"}
                  params={{ emailId: email.id }}
                  className="font-medium text-zinc-900 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-md focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-accent-500"
                >
                  <Highlight text={email.recipient} query={query} />
                </Link>
              )}
              {/* Phones: time and subject move under the recipient. */}
              <span className="mt-0.5 block truncate text-[13px] text-zinc-500 sm:hidden">
                <time dateTime={timeOf(email, view)} className="tabular-nums">
                  {formatSendTime(timeOf(email, view))}
                </time>
                {" · "}
                <Highlight text={email.subject} query={query} />
              </span>
            </td>
            <td className={cn(cell, "hidden truncate sm:table-cell")}>
              <span className="text-zinc-800">
                <Highlight text={email.subject} query={query} />
              </span>
              <span className="text-zinc-500"> — {htmlToText(email.body)}</span>
            </td>
            <td
              className={cn(
                cell,
                "hidden w-40 text-right text-[13px] text-zinc-600 tabular-nums sm:table-cell",
                view === "sent" && !email.sentAt && "text-zinc-400",
              )}
            >
              <time dateTime={timeOf(email, view)}>{formatSendTime(timeOf(email, view))}</time>
            </td>
            <td className={cn(cell, "w-24 pr-2 sm:w-36")}>
              <div className="flex items-center justify-between gap-2">
                <StatusBadge status={email.status} />
                {!readOnly && email.status === "scheduled" && (
                  // Above the row link (z-10) so it edits instead of opening.
                  <Link
                    to="/scheduled/$emailId/edit"
                    params={{ emailId: email.id }}
                    aria-label={`Edit email to ${email.recipient}`}
                    title="Edit"
                    className="relative z-10 hidden size-7 place-items-center rounded-md text-zinc-500 sm:grid transition-[opacity,color] hover:bg-zinc-100 hover:text-zinc-900 focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <Icon icon={PencilEdit02Icon} size={15} />
                  </Link>
                )}
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function TableHead({ view }: { view: EmailView }) {
  // Sticky inside the scroll area; the inset shadow is the bottom rule (borders don't stick).
  const th =
    "sticky top-0 z-20 h-9 bg-white px-3 text-left text-xs font-medium text-zinc-500 shadow-[inset_0_-1px_0_var(--color-zinc-200)]";
  return (
    <thead>
      <tr>
        <th className={cn(th, "w-11 pl-2")}>
          <span className="sr-only">Starred</span>
        </th>
        <th className={cn(th, "sm:w-[28%]")}>Recipient</th>
        <th className={cn(th, "hidden sm:table-cell")}>Subject</th>
        <th className={cn(th, "hidden w-40 text-right sm:table-cell")}>
          {view === "sent" ? "Sent" : "Scheduled for"}
        </th>
        <th className={cn(th, "w-24 pr-2 sm:w-36")}>Status</th>
      </tr>
    </thead>
  );
}

export function EmailTableSkeleton({ view, rows = 8 }: { view: EmailView; rows?: number }) {
  return (
    <table className="w-full table-fixed text-sm" aria-busy>
      <TableHead view={view} />
      <tbody>
        {Array.from({ length: rows }, (_, i) => (
          <tr key={i} className="h-12 border-b border-zinc-100">
            <td className="w-11 pl-4">
              <Skeleton className="size-3.5 rounded-sm" />
            </td>
            <td className="px-3">
              <Skeleton className="h-3 w-3/4" />
            </td>
            <td className="hidden px-3 sm:table-cell">
              <Skeleton className={cn("h-3", i % 3 === 0 ? "w-2/3" : "w-5/6")} />
            </td>
            <td className="hidden px-3 sm:table-cell">
              <Skeleton className="ml-auto h-3 w-24" />
            </td>
            <td className="w-24 px-3 sm:w-36">
              <Skeleton className="h-3 w-16" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
