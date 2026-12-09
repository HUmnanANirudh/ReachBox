import { Alert02Icon, MailOpen01Icon } from "@hugeicons/core-free-icons";
import { Link } from "@tanstack/react-router";
import { Button, buttonStyles } from "@/components";
import { EmailNotFoundError } from "@/api";
import { EmptyState } from "./empty-state";
import type { ListPath } from "./list-search";

/** "Doesn't exist" (with a way back) or "couldn't load" (with retry) for a single email. */
export function EmailLoadError({
  error,
  onRetry,
  backTo,
  backLabel,
}: {
  error: Error;
  onRetry: () => void;
  backTo: ListPath;
  backLabel: string;
}) {
  return error instanceof EmailNotFoundError ? (
    <EmptyState
      icon={MailOpen01Icon}
      title="This email doesn't exist"
      description="It may have been removed, or the link is wrong."
      action={
        <Link to={backTo} className={buttonStyles({ variant: "secondary" })}>
          {backLabel}
        </Link>
      }
    />
  ) : (
    <EmptyState
      icon={Alert02Icon}
      title="Couldn't load this email"
      description="Check your connection and try again."
      action={
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      }
    />
  );
}
