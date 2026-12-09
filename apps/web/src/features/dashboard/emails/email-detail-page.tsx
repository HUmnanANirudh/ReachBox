import {
  Alert02Icon,
  ArrowLeft01Icon,
  MailOpen01Icon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import type { Email, EmailView } from "@reachbox/shared";
import { Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Button, buttonStyles, Icon, Skeleton, UserAvatar } from "@/components";
import { useEmail } from "@/hooks";
import { cn, formatSendTime, pluralize, sanitizeHtml } from "@/lib";
import { EmailNotFoundError } from "@/api";
import { AttachmentCard } from "./attachment-card";
import { EmptyState } from "./empty-state";
import { StarButton } from "./star-button";
import { StatusBadge } from "./status-badge";

const listPath = { scheduled: "/scheduled", sent: "/sent" } as const;

export function EmailDetailPage({ view, emailId }: { view: EmailView; emailId: string }) {
  const { data: email, isPending, isError, error, refetch } = useEmail(emailId);
  const back = listPath[view];

  return (
    <div className="mx-auto w-full max-w-3xl px-6 pt-5 pb-16">
      <Link
        to={back}
        className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2.5" })}
      >
        <Icon icon={ArrowLeft01Icon} size={15} />
        {view === "sent" ? "Sent" : "Scheduled"}
      </Link>

      {isPending ? (
        <DetailSkeleton />
      ) : isError ? (
        error instanceof EmailNotFoundError ? (
          <EmptyState
            icon={MailOpen01Icon}
            title="This email doesn't exist"
            description="It may have been removed, or the link is wrong."
            action={
              <Link to={back} className={buttonStyles({ variant: "secondary" })}>
                Back to {view}
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={Alert02Icon}
            title="Couldn't open this email"
            description="Check your connection and try again."
            action={
              <Button variant="secondary" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        )
      ) : (
        <EmailBody email={email} />
      )}
    </div>
  );
}

function EmailBody({ email }: { email: Email }) {
  const html = useMemo(() => sanitizeHtml(email.body), [email.body]);
  const when =
    email.status === "sent" && email.sentAt
      ? `Sent ${formatSendTime(email.sentAt)}`
      : email.status === "failed"
        ? `Failed · was due ${formatSendTime(email.scheduledAt)}`
        : `Scheduled for ${formatSendTime(email.scheduledAt)}`;

  return (
    <article className="mt-4">
      <div className="flex items-start gap-3">
        <h1 className="flex-1 text-xl font-semibold tracking-[-0.02em] text-balance text-zinc-900">
          {email.subject}
        </h1>
        <div className="flex shrink-0 items-center gap-3 pt-0.5">
          <StatusBadge status={email.status} />
          <StarButton id={email.id} starred={email.starred} />
          {email.status === "scheduled" && (
            <Link
              to="/scheduled/$emailId/edit"
              params={{ emailId: email.id }}
              className={buttonStyles({ variant: "secondary", size: "sm" })}
            >
              <Icon icon={PencilEdit02Icon} size={14} />
              Edit
            </Link>
          )}
        </div>
      </div>

      <div className="mt-5 flex items-center gap-3 border-b border-zinc-200 pb-5">
        <UserAvatar name={email.sender} size={36} />
        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate font-medium text-zinc-900">{email.sender}</p>
          <p className="truncate text-zinc-500">
            to <span className="text-zinc-700">{email.recipient}</span>
          </p>
        </div>
        <time
          dateTime={email.sentAt ?? email.scheduledAt}
          className={cn(
            "shrink-0 text-right text-[13px] tabular-nums",
            email.status === "failed" ? "text-red-700" : "text-zinc-600",
          )}
        >
          {when}
        </time>
      </div>

      {email.status === "failed" && (
        <p className="mt-5 flex items-start gap-2 rounded-md bg-red-50 px-3 py-2.5 text-[13px] text-red-800">
          <Icon icon={Alert02Icon} size={15} className="mt-px shrink-0" />
          The SMTP server rejected this email after 3 attempts. Nothing else in the campaign was
          affected.
        </p>
      )}

      <div className="email-body mt-6" dangerouslySetInnerHTML={{ __html: html }} />

      {email.attachments.length > 0 && (
        <section aria-label="Attachments" className="mt-8 border-t border-zinc-200 pt-5">
          <p className="mb-3 text-[13px] text-zinc-500">
            {pluralize(email.attachments.length, "attachment")}
          </p>
          <div className="flex flex-wrap gap-3">
            {email.attachments.map((a) => (
              <AttachmentCard key={a.name} attachment={a} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function DetailSkeleton() {
  return (
    <div className="mt-4" aria-busy>
      <Skeleton className="h-6 w-2/3" />
      <div className="mt-5 flex items-center gap-3 border-b border-zinc-200 pb-5">
        <Skeleton className="size-9 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-48" />
          <Skeleton className="h-3 w-32" />
        </div>
      </div>
      <div className="mt-6 space-y-3">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3 w-4/6" />
      </div>
    </div>
  );
}
