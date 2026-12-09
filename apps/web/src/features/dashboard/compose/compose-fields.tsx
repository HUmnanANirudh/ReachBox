import { useState, type ReactNode } from "react";
import { z } from "zod";
import { cn } from "@/lib";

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
