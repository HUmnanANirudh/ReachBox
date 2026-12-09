import { Clock01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useId, useRef } from "react";
import { Button, Icon, Input } from "@/components";
import { cn, formatSendTime } from "@/lib";

const pad = (n: number) => String(n).padStart(2, "0");

/** datetime-local wants "YYYY-MM-DDTHH:mm" in local time. */
export function toLocalInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** 15 minutes from now, rounded up to the next 5. */
export function defaultStart(): string {
  const d = new Date(Date.now() + 15 * 60_000);
  d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
  return toLocalInput(d);
}

function presets(): { label: string; value: string }[] {
  const inHour = new Date(Date.now() + 60 * 60_000);
  inHour.setSeconds(0, 0);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  const monday = new Date();
  monday.setDate(monday.getDate() + ((8 - monday.getDay()) % 7 || 7));
  monday.setHours(9, 0, 0, 0);
  return [
    { label: "In 1 hour", value: toLocalInput(inHour) },
    { label: "Tomorrow morning", value: toLocalInput(tomorrow) },
    { label: "Monday morning", value: toLocalInput(monday) },
  ];
}

interface SchedulePickerProps {
  value: string;
  open: boolean;
  error?: string;
  onOpenChange: (open: boolean) => void;
  onChange: (value: string) => void;
}

/** Clock button in the compose header; opens a small "send at" panel. */
export function SchedulePicker({
  value,
  open,
  error,
  onOpenChange,
  onChange,
}: SchedulePickerProps) {
  const inputId = useId();
  const wrapper = useRef<HTMLDivElement>(null);
  const date = value ? new Date(value) : null;
  const label = date && !Number.isNaN(date.getTime()) ? formatSendTime(date.toISOString()) : null;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: Event) => {
      if (!wrapper.current?.contains(e.target as Node)) onOpenChange(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label ? `Send time: ${label}` : "Pick send time"}
        title="Send time"
        onClick={() => onOpenChange(!open)}
        className={cn(
          "inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] transition-colors hover:bg-zinc-100",
          error ? "text-red-700" : "text-zinc-600 hover:text-zinc-900",
          open && "bg-zinc-100 text-zinc-900",
        )}
      >
        <Icon icon={Clock01Icon} size={18} />
        {label && <span className="hidden tabular-nums sm:inline">{label}</span>}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Send time"
          className="absolute top-full right-0 z-30 mt-2 w-72 animate-fade-in rounded-xl bg-white p-3 shadow-lg ring-1 ring-zinc-200"
        >
          <label htmlFor={inputId} className="text-[13px] font-medium text-zinc-800">
            Start sending at
          </label>
          <Input
            id={inputId}
            type="datetime-local"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={!!error}
            className="mt-1.5 tabular-nums"
          />
          {error && <p className="mt-1.5 text-[13px] text-red-600">{error}</p>}
          <div className="mt-3 flex flex-col">
            {presets().map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  onChange(p.value);
                  onOpenChange(false);
                }}
                className="flex items-center justify-between rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-700 hover:bg-zinc-100"
              >
                {p.label}
                <span className="text-zinc-500 tabular-nums">
                  {formatSendTime(new Date(p.value).toISOString())}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-2 flex justify-end border-t border-zinc-100 pt-2">
            <Button size="sm" variant="secondary" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
