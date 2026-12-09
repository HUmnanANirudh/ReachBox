import {
  Csv01Icon,
  FileUploadIcon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@hugeicons/core-free-icons";
import type { CSSProperties, ReactNode } from "react";
import { Icon } from "@/components";
import { cn } from "@/lib";
import type { StepId } from "../content";

/** Props that make an element reveal (staggered by `i`) when its screen becomes active. */
const reveal = (i: number) =>
  ({ "data-reveal": true, style: { "--i": i } as CSSProperties }) as const;

/**
 * Simplified product screens for "How it works". Decorative. `active` drives the
 * content reveal (see how-it-works.css).
 */
export function StepScreen({ step, active }: { step: StepId; active: boolean }) {
  return (
    <div aria-hidden inert data-active={active} className="step-screen min-h-88 p-6 text-left">
      {step === "upload" && <UploadScreen />}
      {step === "write" && <WriteScreen />}
      {step === "pace" && <PaceScreen />}
      {step === "send" && <SendScreen />}
    </div>
  );
}

function UploadScreen() {
  return (
    <>
      <div
        {...reveal(0)}
        className="flex flex-col items-center rounded-xl border border-dashed border-accent-300 bg-accent-50/60 px-6 py-8 text-center"
      >
        <Icon icon={FileUploadIcon} size={22} className="text-accent-600" />
        <p className="mt-2 text-sm font-medium text-zinc-800">Drop a lead file</p>
        <p className="text-xs text-zinc-500">CSV or plain text</p>
      </div>
      <div {...reveal(2)} className="mt-4 rounded-lg px-3 py-3 ring-1 ring-zinc-200">
        <div className="flex items-center gap-3">
          <span className="grid size-8 place-items-center rounded-md bg-accent-50 text-accent-600">
            <Icon icon={Csv01Icon} size={16} />
          </span>
          <div className="text-[13px]">
            <p className="font-medium text-zinc-900">q3-leads.csv</p>
            <p className="text-zinc-500">
              <span className="font-medium text-zinc-700 tabular-nums">248 addresses</span> found ·
              12 duplicates removed
            </p>
          </div>
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-zinc-100">
          <div data-fill className="h-full rounded-full bg-accent-500" />
        </div>
      </div>
    </>
  );
}

function WriteScreen() {
  const fields = [
    ["From", "alex@reachbox.dev"],
    ["To", "q3-leads.csv · 248 addresses"],
    ["Subject", "Quick question about your outbound process"],
  ];
  return (
    <>
      {fields.map(([k, v], i) => (
        <div
          key={k}
          {...reveal(i)}
          className="flex gap-3 border-b border-zinc-200 py-2.5 text-[13px]"
        >
          <span className="w-14 shrink-0 text-zinc-500">{k}</span>
          <span className="truncate text-zinc-800">{v}</span>
        </div>
      ))}
      <div {...reveal(3)} className="mt-4 rounded-xl bg-zinc-50 p-2 ring-1 ring-zinc-200/70">
        <div className="flex w-fit gap-1 rounded-full bg-white px-2 py-1 ring-1 ring-zinc-200/80">
          {[TextBoldIcon, TextItalicIcon, TextUnderlineIcon].map((icon, i) => (
            <span key={i} className="grid size-6 place-items-center text-zinc-500">
              <Icon icon={icon} size={14} />
            </span>
          ))}
        </div>
        <div className="space-y-2 px-2 py-3 text-[13px] text-zinc-700">
          <p {...reveal(4)}>Hi there,</p>
          <p {...reveal(5)}>I noticed your team has been growing its sales org this quarter…</p>
        </div>
      </div>
    </>
  );
}

function PaceScreen() {
  const settings = [
    ["Start", "Mon, 9:00 AM"],
    ["Delay", "2 sec"],
    ["Hourly limit", "200"],
  ];
  const hours = [200, 200, 200, 48];
  return (
    <>
      <div className="grid grid-cols-3 gap-3">
        {settings.map(([k, v], i) => (
          <div key={k} {...reveal(i)} className="rounded-lg px-3 py-2.5 ring-1 ring-zinc-200">
            <p className="text-xs text-zinc-500">{k}</p>
            <p className="mt-0.5 text-sm font-medium text-zinc-900 tabular-nums">{v}</p>
          </div>
        ))}
      </div>
      <p {...reveal(3)} className="mt-6 text-xs text-zinc-500">
        Emails per hour
      </p>
      <div className="mt-2 flex h-28 items-end gap-3">
        {hours.map((n, i) => (
          <div key={i} className="flex h-full flex-1 flex-col justify-end gap-1.5">
            <div
              data-bar
              style={{ height: `${(n / 200) * 100}%`, "--i": i } as CSSProperties}
              className="w-full rounded-md bg-accent-500/85"
            />
            <span className="text-center text-[11px] text-zinc-500 tabular-nums">{9 + i}:00</span>
          </div>
        ))}
      </div>
      <p {...reveal(6)} className="mt-4 text-[13px] text-zinc-600">
        648 emails · last one ≈ <span className="font-medium text-zinc-900">12:24 PM</span>
      </p>
    </>
  );
}

function SendScreen() {
  const rows = [
    ["maya@northwind.io", "9:00 AM", "sent"],
    ["d.okafor@lumenstack.com", "9:02 AM", "sent"],
    ["priya@fieldnote.app", "9:04 AM", "sent"],
    ["jonas@kettle.so", "9:06 AM", "sending"],
    ["sara@harborline.co", "9:08 AM", "scheduled"],
    ["tom@brightpath.dev", "9:10 AM", "scheduled"],
  ] as const;
  return (
    <>
      <p {...reveal(0)} className="text-sm font-semibold text-zinc-900">
        Scheduled
      </p>
      <ul className="mt-3">
        {rows.map(([to, time, status], i) => (
          <li
            key={to}
            {...reveal(i + 1)}
            className="flex items-center gap-3 border-b border-zinc-100 py-2.5 text-[13px]"
          >
            <span className="min-w-0 flex-1 truncate text-zinc-800">{to}</span>
            <span className="text-zinc-500 tabular-nums">{time}</span>
            <Status status={status} />
          </li>
        ))}
      </ul>
    </>
  );
}

function Status({ status }: { status: "sent" | "sending" | "scheduled" }) {
  const label: Record<typeof status, ReactNode> = {
    sent: "Sent",
    sending: "Sending",
    scheduled: "Scheduled",
  };
  return (
    <span className="inline-flex w-22 items-center gap-2 text-zinc-700">
      <span
        className={cn(
          "size-1.5 rounded-full",
          status === "sent" && "bg-emerald-500",
          status === "sending" && "animate-pulse bg-amber-500",
          status === "scheduled" && "bg-accent-500",
        )}
      />
      {label[status]}
    </span>
  );
}
