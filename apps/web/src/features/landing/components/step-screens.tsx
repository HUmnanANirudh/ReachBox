import {
  Csv01Icon,
  FileUploadIcon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
} from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import { Icon } from "@/components";
import type { StepId } from "../content";
import { ProductPreview } from "./product-preview";

/** Simplified product screens for the "How it works" steps. Decorative. */
export function StepScreen({ step }: { step: StepId }) {
  return (
    <div aria-hidden inert className="text-left">
      {step === "upload" ? <UploadScreen /> : null}
      {step === "write" ? <WriteScreen /> : null}
      {step === "pace" ? <PaceScreen /> : null}
      {step === "send" ? <ProductPreview /> : null}
    </div>
  );
}

function Pad({ children }: { children: ReactNode }) {
  return <div className="min-h-80 p-6">{children}</div>;
}

function UploadScreen() {
  return (
    <Pad>
      <div className="flex flex-col items-center rounded-xl border border-dashed border-accent-300 bg-accent-50/60 px-6 py-8 text-center">
        <Icon icon={FileUploadIcon} size={22} className="text-accent-600" />
        <p className="mt-2 text-sm font-medium text-zinc-800">Drop a lead file</p>
        <p className="text-xs text-zinc-500">CSV or plain text</p>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2.5 ring-1 ring-zinc-200">
        <span className="grid size-8 place-items-center rounded-md bg-accent-50 text-accent-600">
          <Icon icon={Csv01Icon} size={16} />
        </span>
        <div className="text-[13px]">
          <p className="font-medium text-zinc-900">q3-leads.csv</p>
          <p className="text-zinc-500">
            <span className="font-medium text-zinc-700 tabular-nums">248 addresses</span> found · 12
            duplicates removed
          </p>
        </div>
      </div>
    </Pad>
  );
}

function WriteScreen() {
  return (
    <Pad>
      {[
        ["From", "alex@reachbox.dev"],
        ["To", "q3-leads.csv · 248 addresses"],
        ["Subject", "Quick question about your outbound process"],
      ].map(([k, v]) => (
        <div key={k} className="flex gap-3 border-b border-zinc-200 py-2.5 text-[13px]">
          <span className="w-14 text-zinc-500">{k}</span>
          <span className="truncate text-zinc-800">{v}</span>
        </div>
      ))}
      <div className="mt-4 rounded-xl bg-zinc-50 p-2 ring-1 ring-zinc-200/70">
        <div className="flex w-fit gap-1 rounded-full bg-white px-2 py-1 ring-1 ring-zinc-200/80">
          {[TextBoldIcon, TextItalicIcon, TextUnderlineIcon].map((icon, i) => (
            <span key={i} className="grid size-6 place-items-center text-zinc-500">
              <Icon icon={icon} size={14} />
            </span>
          ))}
        </div>
        <div className="space-y-2 px-2 py-3 text-[13px] text-zinc-700">
          <p>Hi there,</p>
          <p>I noticed your team has been growing its sales org this quarter…</p>
        </div>
      </div>
    </Pad>
  );
}

function PaceScreen() {
  const hours = [200, 200, 200, 48];
  return (
    <Pad>
      <div className="grid grid-cols-3 gap-3">
        {[
          ["Start", "Mon, 9:00 AM"],
          ["Delay", "2 sec"],
          ["Hourly limit", "200"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg px-3 py-2.5 ring-1 ring-zinc-200">
            <p className="text-xs text-zinc-500">{k}</p>
            <p className="mt-0.5 text-sm font-medium text-zinc-900 tabular-nums">{v}</p>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs text-zinc-500">Emails per hour</p>
      <div className="mt-2 flex h-28 items-end gap-3">
        {hours.map((n, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
            <div
              className="w-full rounded-md bg-accent-500/85"
              style={{ height: `${(n / 200) * 100}%` }}
            />
            <span className="text-[11px] text-zinc-500 tabular-nums">{9 + i}:00</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-zinc-600">
        648 emails · last one ≈ <span className="font-medium text-zinc-900">12:24 PM</span>
      </p>
    </Pad>
  );
}
