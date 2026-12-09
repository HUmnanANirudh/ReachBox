import { Alert02Icon, ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { updateEmailSchema, type Attachment, type Email } from "@reachbox/shared";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { buttonStyles, Icon, Skeleton, useToast } from "@/components";
import { EmailLockedError } from "@/api";
import { useEmail, useUpdateEmail } from "@/hooks";
import { formatSendTime, sanitizeHtml } from "@/lib";
import { EmailLoadError, EmptyState, StatusBadge } from "../emails";
import { AttachButton } from "./attach-button";
import {
  AttachmentList,
  BodyField,
  ComposeHeader,
  ComposeRow,
  SubjectRow,
  useFieldErrors,
} from "./compose-fields";
import { SchedulePicker, toLocalInput } from "./schedule-picker";
import { toAttachment, useAttachments } from "./use-attachments";

export function EditEmailPage({ emailId }: { emailId: string }) {
  const { data: email, isPending, isError, error, refetch } = useEmail(emailId);

  if (isPending) return <EditSkeleton />;
  if (isError) {
    return (
      <EmailLoadError
        error={error}
        onRetry={() => void refetch()}
        backTo="/scheduled"
        backLabel="Back to scheduled"
      />
    );
  }
  if (email.status !== "scheduled") {
    return (
      <EmptyState
        icon={Alert02Icon}
        title="This email can't be edited anymore"
        description="Only emails that haven't started sending can change."
        action={
          <Link
            to={email.status === "sending" ? "/scheduled/$emailId" : "/sent/$emailId"}
            params={{ emailId }}
            className={buttonStyles({ variant: "secondary" })}
          >
            View email
          </Link>
        }
      />
    );
  }
  return <EditForm email={email} />;
}

function EditForm({ email }: { email: Email }) {
  const navigate = useNavigate();
  const toast = useToast();
  const update = useUpdateEmail(email.id);
  const initialHtml = useMemo(() => sanitizeHtml(email.body), [email.body]);

  const [subject, setSubject] = useState(email.subject);
  const [body, setBody] = useState(initialHtml);
  const [sendAt, setSendAt] = useState(() => toLocalInput(new Date(email.scheduledAt)));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [kept, setKept] = useState<Attachment[]>(email.attachments);
  const added = useAttachments();
  const { errors, clearError, showZodErrors } = useFieldErrors<
    "subject" | "body" | "scheduledAt" | "attachments"
  >();
  const backToEmail = () => navigate({ to: "/scheduled/$emailId", params: { emailId: email.id } });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const date = sendAt ? new Date(sendAt) : null;
    const result = updateEmailSchema.safeParse({
      subject,
      body,
      scheduledAt: date && !Number.isNaN(date.getTime()) ? date.toISOString() : "",
      attachments: [...kept, ...added.files.map(toAttachment)],
    });
    if (!result.success) {
      if (showZodErrors(result.error).scheduledAt) setPickerOpen(true);
      return;
    }
    update.mutate(result.data, {
      onSuccess: (saved) => {
        toast.show({
          tone: "success",
          title: "Changes saved",
          description: `Sends ${formatSendTime(saved.scheduledAt).toLowerCase()}.`,
        });
        void backToEmail();
      },
      onError: (err) =>
        toast.show({
          tone: "error",
          title: err instanceof EmailLockedError ? "Too late to edit" : "Couldn't save changes",
          description:
            err instanceof EmailLockedError
              ? "This email already started sending."
              : "Try again in a moment.",
        }),
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto w-full max-w-4xl px-6 pt-5 pb-16">
      <Link
        to="/scheduled/$emailId"
        params={{ emailId: email.id }}
        className={buttonStyles({ variant: "ghost", size: "sm", className: "-ml-2.5" })}
      >
        <Icon icon={ArrowLeft01Icon} size={15} />
        Back to email
      </Link>

      <div className="mt-3">
        <ComposeHeader
          title="Edit email"
          submitLabel="Save changes"
          pendingLabel="Saving…"
          pending={update.isPending}
        >
          <AttachButton count={kept.length + added.files.length} onPick={added.add} />
          <SchedulePicker
            value={sendAt}
            open={pickerOpen}
            error={errors.scheduledAt}
            onOpenChange={setPickerOpen}
            onChange={(v) => {
              setSendAt(v);
              clearError("scheduledAt");
            }}
          />
        </ComposeHeader>
      </div>

      <div className="mx-auto mt-6 max-w-3xl">
        <ComposeRow label="From" htmlFor="from">
          <p id="from" className="py-2.5 text-sm text-zinc-700">
            {email.sender}
          </p>
        </ComposeRow>
        <ComposeRow label="To" htmlFor="to" bordered>
          <div className="flex items-center gap-3 py-1.5">
            <span id="to" className="rounded-md bg-zinc-100 px-2 py-1 text-[13px] text-zinc-800">
              {email.recipient}
            </span>
            <StatusBadge status={email.status} />
          </div>
        </ComposeRow>
        <SubjectRow
          value={subject}
          error={errors.subject}
          onChange={(v) => {
            setSubject(v);
            clearError("subject");
          }}
        />

        <div className="mt-4">
          <BodyField
            initialHtml={initialHtml}
            error={errors.body}
            onChange={(html) => {
              setBody(html);
              if (html) clearError("body");
            }}
          />
        </div>
        <AttachmentList
          kept={kept}
          onRemoveKept={(a) => setKept((current) => current.filter((k) => k !== a))}
          picked={added}
          error={errors.attachments}
        />
      </div>
    </form>
  );
}

function EditSkeleton() {
  return (
    <div className="mx-auto w-full max-w-4xl px-6 pt-16" aria-busy>
      <Skeleton className="h-6 w-40" />
      <div className="mx-auto mt-8 max-w-3xl space-y-5">
        <Skeleton className="h-4 w-64" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    </div>
  );
}
