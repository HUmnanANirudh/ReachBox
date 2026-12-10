import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { scheduleEmailsSchema, sendTimeAt } from "@reachbox/shared";
import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Icon, Spinner, useToast } from "@/components";
import { useScheduleEmails, useSenders } from "@/hooks";
import { cn, formatSendTime, formatTime, pluralize } from "@/lib";
import { getErrorMessage } from "@/lib/api-client";
import { AttachmentCard } from "../emails";
import { AttachButton } from "./attach-button";
import { ComposeRow, NumberField, sendButtonStyles, useFieldErrors } from "./compose-fields";
import { RecipientField, type UploadedList } from "./recipient-field";
import { RichEditor } from "./rich-editor";
import { defaultStart, SchedulePicker } from "./schedule-picker";
import { toAttachment, useAttachments } from "./use-attachments";

export function ComposePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const schedule = useScheduleEmails();

  const senders = useSenders().data ?? [];
  const [picked, setSender] = useState<string>();
  const sender = picked ?? senders[0] ?? "";
  const [typed, setTyped] = useState<string[]>([]);
  const [list, setList] = useState<UploadedList | null>(null);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [startAt, setStartAt] = useState(defaultStart);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [delaySeconds, setDelaySeconds] = useState("2");
  const [hourlyLimit, setHourlyLimit] = useState("200");
  const attachments = useAttachments();
  const { errors, setErrors, clearError, showZodErrors } = useFieldErrors<
    "recipients" | "subject" | "body" | "startAt" | "delayBetweenMs" | "hourlyLimit" | "attachments"
  >();

  const recipients = [...new Set([...(list?.emails ?? []), ...typed])];
  const start = startAt ? new Date(startAt) : null;
  const delayMs = Math.round(Number(delaySeconds) * 1000);
  const limit = Number(hourlyLimit);
  const lastSendAt =
    recipients.length > 1 && start && delayMs >= 0 && limit > 0
      ? sendTimeAt(recipients.length - 1, start, delayMs, limit)
      : null;

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = scheduleEmailsSchema.safeParse({
      sender,
      subject,
      body,
      recipients,
      startAt: start && !Number.isNaN(start.getTime()) ? start.toISOString() : "",
      delayBetweenMs: delayMs,
      hourlyLimit: limit,
      attachments: attachments.files.map(toAttachment),
    });
    if (!result.success) {
      if (showZodErrors(result.error).startAt) setPickerOpen(true);
      return;
    }
    setErrors({});
    schedule.mutate(
      { input: result.data, files: attachments.files.map((f) => f.file) },
      {
        onSuccess: ({ count }) => {
          toast.show({
            tone: "success",
            title: `${pluralize(count, "email")} scheduled`,
            description: `First send ${formatSendTime(result.data.startAt).toLowerCase()}.`,
          });
          void navigate({ to: "/scheduled" });
        },
        onError: (err) =>
          toast.show({
            tone: "error",
            title: "Couldn't schedule emails",
            description: getErrorMessage(err),
          }),
      },
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto w-full max-w-4xl px-6 pt-6 pb-16">
      <header className="flex items-center gap-1">
        <h1 className="flex-1 text-lg font-semibold tracking-[-0.02em] text-zinc-900 sm:text-xl">
          Compose new email
        </h1>

        <AttachButton count={attachments.files.length} onPick={attachments.add} />

        <SchedulePicker
          value={startAt}
          open={pickerOpen}
          error={errors.startAt}
          onOpenChange={setPickerOpen}
          onChange={(v) => {
            setStartAt(v);
            clearError("startAt");
          }}
        />

        <button
          type="submit"
          disabled={schedule.isPending}
          className={cn(sendButtonStyles, "ml-2")}
        >
          {schedule.isPending && <Spinner size={14} />}
          {schedule.isPending ? "Scheduling…" : "Send later"}
        </button>
      </header>

      <div className="mx-auto mt-6 max-w-3xl">
        <ComposeRow label="From" htmlFor="sender">
          <div className="relative inline-flex max-w-full py-1.5">
            <select
              id="sender"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="h-8 max-w-full appearance-none truncate rounded-md bg-zinc-100 pr-8 pl-3 text-sm text-zinc-900 transition-colors hover:bg-zinc-200/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              {senders.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <Icon
              icon={ArrowDown01Icon}
              size={14}
              className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-zinc-500"
            />
          </div>
        </ComposeRow>

        <ComposeRow label="To" htmlFor="to" error={errors.recipients} errorId="to-error" bordered>
          <RecipientField
            id="to"
            typed={typed}
            list={list}
            invalid={!!errors.recipients}
            describedBy={errors.recipients ? "to-error" : undefined}
            onTypedChange={(next) => {
              setTyped(next);
              if (next.length) clearError("recipients");
            }}
            onListChange={(next) => {
              setList(next);
              if (next) clearError("recipients");
            }}
            onError={(message) => setErrors((e) => ({ ...e, recipients: message ?? undefined }))}
          />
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

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
          <NumberField
            id="delay"
            label="Delay between 2 emails"
            unit="sec"
            min={0}
            value={delaySeconds}
            invalid={!!errors.delayBetweenMs}
            onChange={(v) => {
              setDelaySeconds(v);
              clearError("delayBetweenMs");
            }}
          />
          <NumberField
            id="hourlyLimit"
            label="Hourly limit"
            unit="/ hour"
            min={1}
            value={hourlyLimit}
            invalid={!!errors.hourlyLimit}
            onChange={(v) => {
              setHourlyLimit(v);
              clearError("hourlyLimit");
            }}
          />
          {lastSendAt && (
            <p className="text-[13px] text-zinc-500 tabular-nums sm:ml-auto">
              {pluralize(recipients.length, "email")} · last one ≈{" "}
              {lastSendAt.toDateString() === start?.toDateString()
                ? formatTime(lastSendAt)
                : formatSendTime(lastSendAt.toISOString())}
            </p>
          )}
        </div>
        {(errors.delayBetweenMs || errors.hourlyLimit) && (
          <p className="-mt-1 mb-2 text-[13px] text-red-600">
            {errors.delayBetweenMs ?? errors.hourlyLimit}
          </p>
        )}

        <RichEditor
          id="body"
          placeholder="Write your email…"
          invalid={!!errors.body}
          describedBy={errors.body ? "body-error" : undefined}
          onChange={(html) => {
            setBody(html);
            if (html) clearError("body");
          }}
        />
        {errors.body && (
          <p id="body-error" className="mt-1.5 text-[13px] text-red-600">
            {errors.body}
          </p>
        )}

        {attachments.files.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-3">
            {attachments.files.map((f) => (
              <AttachmentCard
                key={f.id}
                attachment={toAttachment(f)}
                previewUrl={f.previewUrl}
                onRemove={() => attachments.remove(f.id)}
              />
            ))}
          </div>
        )}
        {(errors.attachments ?? attachments.error) && (
          <p className="mt-2 text-[13px] text-red-600">{errors.attachments ?? attachments.error}</p>
        )}
      </div>
    </form>
  );
}
