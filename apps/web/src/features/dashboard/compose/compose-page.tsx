import { ArrowDown01Icon, Attachment01Icon } from "@hugeicons/core-free-icons";
import { MAX_ATTACHMENT_BYTES, scheduleEmailsSchema, type Attachment } from "@reachbox/shared";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { Icon, Spinner, useToast } from "@/components";
import { useScheduleEmails } from "@/hooks";
import { cn, formatSendTime, formatTime, pluralize } from "@/lib";
import { mockSenders } from "@/mocks";
import { AttachmentCard } from "../emails";
import { estimatePacing } from "./pacing";
import { RecipientField, type UploadedList } from "./recipient-field";
import { RichEditor } from "./rich-editor";
import { defaultStart, SchedulePicker } from "./schedule-picker";

type ErrorKey =
  | "sender"
  | "subject"
  | "body"
  | "recipients"
  | "startAt"
  | "delayBetweenMs"
  | "hourlyLimit"
  | "attachments";
type FieldErrors = Partial<Record<ErrorKey, string>>;

interface PickedFile {
  id: string;
  file: File;
  /** Object URL for image thumbnails; revoked on remove/unmount. */
  previewUrl?: string;
}

const toMeta = ({ file }: PickedFile): Attachment => ({
  name: file.name,
  size: file.size,
  contentType: file.type || "application/octet-stream",
});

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
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const fileInput = useRef<HTMLInputElement>(null);

  const recipients = [...new Set([...(list?.emails ?? []), ...typed])];
  const start = startAt ? new Date(startAt) : null;
  const delayMs = Math.round(Number(delaySeconds) * 1000);
  const limit = Number(hourlyLimit);
  const pacing =
    recipients.length > 1 && start && delayMs >= 0 && limit > 0
      ? estimatePacing(recipients.length, start, delayMs, limit)
      : null;

  // Revoke thumbnails when leaving the page.
  const filesRef = useRef(files);
  useEffect(() => {
    filesRef.current = files;
  }, [files]);
  useEffect(
    () => () => filesRef.current.forEach((f) => f.previewUrl && URL.revokeObjectURL(f.previewUrl)),
    [],
  );

  const clearError = (key: ErrorKey) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));

  function addFiles(picked: FileList | null) {
    if (!picked?.length) return;
    const tooBig = [...picked].filter((f) => f.size > MAX_ATTACHMENT_BYTES);
    const next = [...picked]
      .filter((f) => f.size <= MAX_ATTACHMENT_BYTES)
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      }));
    setFiles((current) => [...current, ...next]);
    setErrors((e) => ({
      ...e,
      attachments: tooBig.length
        ? `${tooBig.map((f) => f.name).join(", ")} ${tooBig.length === 1 ? "is" : "are"} over 10 MB`
        : undefined,
    }));
  }

  function removeFile(id: string) {
    setFiles((current) => {
      const gone = current.find((f) => f.id === id);
      if (gone?.previewUrl) URL.revokeObjectURL(gone.previewUrl);
      return current.filter((f) => f.id !== id);
    });
    clearError("attachments");
  }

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
      attachments: files.map(toMeta),
    });
    if (!result.success) {
      const flat = z.flattenError(result.error).fieldErrors;
      const next = Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, v?.[0]]));
      setErrors(next);
      if (next.startAt) setPickerOpen(true);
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
      <header className="flex items-center gap-1">
        <h1 className="flex-1 text-lg font-semibold sm:text-xl tracking-[-0.02em] text-zinc-900">
          Compose new email
        </h1>

        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          aria-label={
            files.length
              ? `Attach files (${pluralize(files.length, "file")} attached)`
              : "Attach files"
          }
          title="Attach files"
          className="relative grid size-8 place-items-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
        >
          <Icon icon={Attachment01Icon} size={18} />
          {files.length > 0 && (
            <span className="absolute right-0.5 bottom-0.5 grid min-w-3.5 place-items-center rounded-full bg-accent-600 px-0.5 text-[10px] leading-3.5 font-semibold text-white tabular-nums">
              {files.length}
            </span>
          )}
        </button>
        <input
          ref={fileInput}
          type="file"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />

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
          className="ml-2 inline-flex h-8 items-center gap-2 rounded-full px-4 text-sm font-medium text-accent-700 ring-1 ring-accent-500 transition-colors ring-inset hover:bg-accent-50 active:bg-accent-100 disabled:opacity-60"
        >
          {schedule.isPending && <Spinner size={14} />}
          {schedule.isPending ? "Scheduling…" : "Send later"}
        </button>
      </header>

      <div className="mx-auto mt-6 max-w-3xl">
        <Row label="From" htmlFor="sender">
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
        </Row>

        <Row label="To" htmlFor="to" error={errors.recipients} errorId="to-error" bordered>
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
        </Row>

        <Row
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
        </Row>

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

        {files.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-3">
            {files.map((f) => (
              <AttachmentCard
                key={f.id}
                attachment={toMeta(f)}
                previewUrl={f.previewUrl}
                onRemove={() => removeFile(f.id)}
              />
            ))}
          </div>
        )}
        {errors.attachments && (
          <p className="mt-2 text-[13px] text-red-600">{errors.attachments}</p>
        )}
      </div>
    </form>
  );
}

function Row({
  label,
  htmlFor,
  error,
  errorId,
  bordered,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  errorId?: string;
  bordered?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "transition-colors",
        bordered && "border-b",
        error ? "border-red-300" : "border-zinc-200 focus-within:border-zinc-400",
      )}
    >
      <div className="flex items-start gap-3">
        <label htmlFor={htmlFor} className="w-16 shrink-0 pt-2.5 text-[13px] text-zinc-600">
          {label}
        </label>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      {error && (
        <p id={errorId} className="pb-2 pl-19 text-[13px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function NumberField({
  id,
  label,
  unit,
  min,
  value,
  invalid,
  onChange,
}: {
  id: string;
  label: string;
  unit: string;
  min: number;
  value: string;
  invalid?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor={id} className="text-[13px] text-zinc-600">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        step={1}
        inputMode="numeric"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid}
        className="h-8 w-16 rounded-md bg-white px-2 text-sm text-zinc-900 tabular-nums ring-1 ring-zinc-200 transition-shadow ring-inset hover:ring-zinc-300 focus:ring-2 focus:ring-accent-500 focus:outline-none aria-invalid:ring-red-400"
      />
      <span className="text-[13px] text-zinc-500">{unit}</span>
    </div>
  );
}
