import { Alert02Icon, ArrowLeft01Icon, MailOpen01Icon } from "@hugeicons/core-free-icons";
import { updateEmailSchema, type Attachment, type Email } from "@reachbox/shared";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState, type FormEvent } from "react";
import { z } from "zod";
import { Button, buttonStyles, Icon, Skeleton, Spinner, useToast } from "@/components";
import { EmailLockedError, EmailNotFoundError } from "@/api";
import { useEmail, useUpdateEmail } from "@/hooks";
import { cn, formatSendTime, sanitizeHtml } from "@/lib";
import { AttachmentCard, EmptyState, StatusBadge } from "../emails";
import { AttachButton } from "./attach-button";
import { ComposeRow, sendButtonStyles } from "./compose-fields";
import { RichEditor } from "./rich-editor";
import { SchedulePicker, toLocalInput } from "./schedule-picker";
import { toAttachment, useAttachments } from "./use-attachments";

type ErrorKey = "subject" | "body" | "scheduledAt" | "attachments";

export function EditEmailPage({ emailId }: { emailId: string }) {
  const { data: email, isPending, isError, error, refetch } = useEmail(emailId);

  if (isPending) return <EditSkeleton />;
  if (isError) {
    return error instanceof EmailNotFoundError ? (
      <EmptyState
        icon={MailOpen01Icon}
        title="This email doesn't exist"
        description="It may have been removed, or the link is wrong."
        action={
          <Link to="/scheduled" className={buttonStyles({ variant: "secondary" })}>
            Back to scheduled
          </Link>
        }
      />
    ) : (
      <EmptyState
        icon={Alert02Icon}
        title="Couldn't load this email"
        description="Check your connection and try again."
        action={
          <Button variant="secondary" onClick={() => refetch()}>
            Try again
          </Button>
        }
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
  const [errors, setErrors] = useState<Partial<Record<ErrorKey, string>>>({});

  const clearError = (key: ErrorKey) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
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
      const flat = z.flattenError(result.error).fieldErrors;
      const next = Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, v?.[0]]));
      setErrors(next);
      if (next.scheduledAt) setPickerOpen(true);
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

  const attachmentCount = kept.length + added.files.length;
  const attachmentError = errors.attachments ?? added.error;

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

      <header className="mt-3 flex items-center gap-1">
        <h1 className="flex-1 text-lg font-semibold tracking-[-0.02em] text-zinc-900 sm:text-xl">
          Edit email
        </h1>
        <AttachButton count={attachmentCount} onPick={added.add} />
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
        <button type="submit" disabled={update.isPending} className={cn(sendButtonStyles, "ml-2")}>
          {update.isPending && <Spinner size={14} />}
          {update.isPending ? "Saving…" : "Save changes"}
        </button>
      </header>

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
        <ComposeRow
          label="Subject"
          htmlFor="subject"
          error={errors.subject}
          errorId="subject-error"
          bordered
        >
          <input
            id="subject"
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
              clearError("subject");
            }}
            placeholder="Subject"
            aria-invalid={!!errors.subject}
            aria-describedby={errors.subject ? "subject-error" : undefined}
            className="h-10 w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none"
          />
        </ComposeRow>

        <div className="mt-4">
          <RichEditor
            id="body"
            initialHtml={initialHtml}
            placeholder="Write your email…"
            invalid={!!errors.body}
            describedBy={errors.body ? "body-error" : undefined}
            onChange={(html) => {
              setBody(html);
              if (html) clearError("body");
            }}
          />
        </div>
        {errors.body && (
          <p id="body-error" className="mt-1.5 text-[13px] text-red-600">
            {errors.body}
          </p>
        )}

        {attachmentCount > 0 && (
          <div className="mt-4 flex flex-wrap gap-3">
            {kept.map((a) => (
              <AttachmentCard
                key={`kept-${a.name}`}
                attachment={a}
                onRemove={() => setKept((current) => current.filter((k) => k !== a))}
              />
            ))}
            {added.files.map((f) => (
              <AttachmentCard
                key={f.id}
                attachment={toAttachment(f)}
                previewUrl={f.previewUrl}
                onRemove={() => added.remove(f.id)}
              />
            ))}
          </div>
        )}
        {attachmentError && <p className="mt-2 text-[13px] text-red-600">{attachmentError}</p>}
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
