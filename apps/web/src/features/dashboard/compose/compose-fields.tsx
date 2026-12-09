import type { Attachment } from "@reachbox/shared";
import { useState, type ReactNode } from "react";
import { z } from "zod";
import { Spinner } from "@/components";
import { cn } from "@/lib";
import { AttachmentCard } from "../emails";
import { RichEditor } from "./rich-editor";
import { toAttachment, type useAttachments } from "./use-attachments";

/** Accent outline pill used for the compose/edit primary action. */
export const sendButtonStyles =
  "inline-flex h-8 items-center gap-2 rounded-full px-4 text-sm font-medium text-accent-700 ring-1 ring-accent-500 transition-colors ring-inset hover:bg-accent-50 active:bg-accent-100 disabled:opacity-60";

/** Label-left row with an optional bottom rule, like a mail client header. */
export function ComposeRow({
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

export function NumberField({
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

/** Per-field error messages for a compose form, filled from a failed zod parse. */
export function useFieldErrors<K extends string>() {
  const [errors, setErrors] = useState<Partial<Record<K, string>>>({});
  const clearError = (key: K) => setErrors((e) => (e[key] ? { ...e, [key]: undefined } : e));
  /** Shows the first message per field; returns them so callers can react (e.g. open a picker). */
  const showZodErrors = (error: z.ZodError) => {
    const flat = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
    const next = Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, v?.[0]]));
    setErrors(next as Partial<Record<K, string>>);
    return next as Partial<Record<K, string>>;
  };
  return { errors, setErrors, clearError, showZodErrors };
}

/** Title on the left; the form's own controls, then the submit pill, on the right. */
export function ComposeHeader({
  title,
  submitLabel,
  pendingLabel,
  pending,
  children,
}: {
  title: string;
  submitLabel: string;
  pendingLabel: string;
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <header className="flex items-center gap-1">
      <h1 className="flex-1 text-lg font-semibold tracking-[-0.02em] text-zinc-900 sm:text-xl">
        {title}
      </h1>
      {children}
      <button type="submit" disabled={pending} className={cn(sendButtonStyles, "ml-2")}>
        {pending && <Spinner size={14} />}
        {pending ? pendingLabel : submitLabel}
      </button>
    </header>
  );
}

export function SubjectRow({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <ComposeRow label="Subject" htmlFor="subject" error={error} errorId="subject-error" bordered>
      <input
        id="subject"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Subject"
        aria-invalid={!!error}
        aria-describedby={error ? "subject-error" : undefined}
        className="h-10 w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none"
      />
    </ComposeRow>
  );
}

/** Rich-text body with its error line. */
export function BodyField({
  initialHtml,
  error,
  onChange,
}: {
  initialHtml?: string;
  error?: string;
  onChange: (html: string) => void;
}) {
  return (
    <>
      <RichEditor
        id="body"
        initialHtml={initialHtml}
        placeholder="Write your email…"
        invalid={!!error}
        describedBy={error ? "body-error" : undefined}
        onChange={onChange}
      />
      {error && (
        <p id="body-error" className="mt-1.5 text-[13px] text-red-600">
          {error}
        </p>
      )}
    </>
  );
}

/** Saved attachments (edit only) followed by newly picked files, plus any error. */
export function AttachmentList({
  kept = [],
  onRemoveKept,
  picked,
  error,
}: {
  kept?: Attachment[];
  onRemoveKept?: (a: Attachment) => void;
  picked: ReturnType<typeof useAttachments>;
  error?: string;
}) {
  return (
    <>
      {kept.length + picked.files.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          {kept.map((a) => (
            <AttachmentCard
              key={`kept-${a.name}`}
              attachment={a}
              onRemove={() => onRemoveKept?.(a)}
            />
          ))}
          {picked.files.map((f) => (
            <AttachmentCard
              key={f.id}
              attachment={toAttachment(f)}
              previewUrl={f.previewUrl}
              onRemove={() => picked.remove(f.id)}
            />
          ))}
        </div>
      )}
      {(error ?? picked.error) && (
        <p className="mt-2 text-[13px] text-red-600">{error ?? picked.error}</p>
      )}
    </>
  );
}
