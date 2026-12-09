import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { scheduleEmailsSchema } from "@reachbox/shared";
import { useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Icon, useToast } from "@/components";
import { useScheduleEmails } from "@/hooks";
import { formatSendTime, formatTime, pluralize } from "@/lib";
import { mockSenders } from "@/mocks";
import { AttachButton } from "./attach-button";
import {
  AttachmentList,
  BodyField,
  ComposeHeader,
  ComposeRow,
  NumberField,
  SubjectRow,
  useFieldErrors,
} from "./compose-fields";
import { estimatePacing } from "./pacing";
import { RecipientField, type UploadedList } from "./recipient-field";
import { defaultStart, SchedulePicker } from "./schedule-picker";
import { toAttachment, useAttachments } from "./use-attachments";

export function ComposePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const schedule = useScheduleEmails();

  const [sender, setSender] = useState(mockSenders[0]!);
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
  const pacing =
    recipients.length > 1 && start && delayMs >= 0 && limit > 0
      ? estimatePacing(recipients.length, start, delayMs, limit)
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
    schedule.mutate(result.data, {
      onSuccess: ({ count }) => {
        toast.show({
          tone: "success",
          title: `${pluralize(count, "email")} scheduled`,
          description: `First send ${formatSendTime(result.data.startAt).toLowerCase()}.`,
        });
        void navigate({ to: "/scheduled" });
      },
      onError: () =>
        toast.show({
          tone: "error",
          title: "Couldn't schedule emails",
          description: "Try again in a moment.",
        }),
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="mx-auto w-full max-w-4xl px-6 pt-6 pb-16">
      <ComposeHeader
        title="Compose new email"
        submitLabel="Send later"
        pendingLabel="Scheduling…"
        pending={schedule.isPending}
      >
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
      </ComposeHeader>

      <div className="mx-auto mt-6 max-w-3xl">
        <ComposeRow label="From" htmlFor="sender">
          <div className="relative inline-flex max-w-full py-1.5">
            <select
              id="sender"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="h-8 max-w-full appearance-none truncate rounded-md bg-zinc-100 pr-8 pl-3 text-sm text-zinc-900 transition-colors hover:bg-zinc-200/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              {mockSenders.map((s) => (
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

        <SubjectRow
          value={subject}
          error={errors.subject}
          onChange={(v) => {
            setSubject(v);
            clearError("subject");
          }}
        />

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
          {pacing && (
            <p className="text-[13px] text-zinc-500 tabular-nums sm:ml-auto">
              {pluralize(recipients.length, "email")} · last one ≈{" "}
              {pacing.lastSendAt.toDateString() === start?.toDateString()
                ? formatTime(pacing.lastSendAt)
                : formatSendTime(pacing.lastSendAt.toISOString())}
            </p>
          )}
        </div>
        {(errors.delayBetweenMs || errors.hourlyLimit) && (
          <p className="-mt-1 mb-2 text-[13px] text-red-600">
            {errors.delayBetweenMs ?? errors.hourlyLimit}
          </p>
        )}

        <BodyField
          error={errors.body}
          onChange={(html) => {
            setBody(html);
            if (html) clearError("body");
          }}
        />
        <AttachmentList picked={attachments} error={errors.attachments} />
      </div>
    </form>
  );
}
