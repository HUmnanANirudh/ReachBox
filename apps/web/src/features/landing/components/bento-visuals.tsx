import { Csv01Icon, DatabaseRestoreIcon, Search01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components";
import { cn } from "@/lib";

// Small, decorative visuals for the feature tiles.

export function ScheduleVisual() {
  const rows = [
    ["9:00:00", "maya@northwind.io", "sent"],
    ["9:02:00", "d.okafor@lumenstack.com", "sent"],
    ["9:04:00", "priya@fieldnote.app", "now"],
    ["9:06:00", "jonas@kettle.so", "next"],
    ["9:08:00", "sara@harborline.co", "next"],
  ] as const;
  return (
    <ol aria-hidden className="relative space-y-3 pl-5 text-[13px]">
      <span className="absolute top-1.5 bottom-1.5 left-[5px] w-px bg-zinc-200" />
      {rows.map(([time, to, state]) => (
        <li key={time} className="relative flex items-center gap-3">
          <span
            className={cn(
              "absolute -left-5 top-1/2 size-2.5 -translate-y-1/2 rounded-full ring-4 ring-white",
              state === "sent" && "bg-emerald-500",
              state === "now" && "bg-amber-500",
              state === "next" && "bg-accent-300",
            )}
          />
          <span className="w-16 font-mono text-zinc-500 tabular-nums">{time}</span>
          <span className={cn("truncate", state === "next" ? "text-zinc-500" : "text-zinc-800")}>
            {to}
          </span>
          {state === "now" && (
            <span className="ml-auto text-xs font-medium text-amber-700">Sending</span>
          )}
        </li>
      ))}
    </ol>
  );
}

export function LimitsVisual() {
  const hours = [
    ["9", 100],
    ["10", 100],
    ["11", 24],
  ] as const;
  return (
    <div aria-hidden className="flex h-20 gap-2">
      {hours.map(([h, pct]) => (
        <div key={h} className="flex flex-1 flex-col items-center gap-1">
          <div className="relative w-full flex-1">
            <div
              className="absolute inset-x-0 bottom-0 rounded-md bg-accent-500/80"
              style={{ height: `${pct}%` }}
            />
          </div>
          <span className="text-[11px] text-zinc-500 tabular-nums">{h}:00</span>
        </div>
      ))}
    </div>
  );
}

export function RestartVisual() {
  return (
    <div
      aria-hidden
      className="flex items-center gap-3 rounded-lg bg-zinc-50 px-3 py-2.5 ring-1 ring-zinc-200/80"
    >
      <Icon icon={DatabaseRestoreIcon} size={18} className="text-accent-600" />
      <div className="text-[12px]">
        <p className="font-medium text-zinc-800">Worker restarted</p>
        <p className="text-zinc-500">31 jobs resumed · 0 lost</p>
      </div>
    </div>
  );
}

export function OnceVisual() {
  return (
    <div aria-hidden className="space-y-1.5 font-mono text-[12px]">
      <p className="rounded-md bg-zinc-50 px-2.5 py-1.5 text-zinc-700 ring-1 ring-zinc-200/80">
        add(jobId: <span className="text-accent-700">"em_7f3a"</span>){" "}
        <span className="text-emerald-700">✓</span>
      </p>
      <p className="rounded-md bg-zinc-50 px-2.5 py-1.5 text-zinc-400 line-through ring-1 ring-zinc-200/80">
        add(jobId: "em_7f3a")
      </p>
    </div>
  );
}

export function LeadsVisual() {
  return (
    <div
      aria-hidden
      className="flex items-center gap-3 rounded-lg px-3 py-2.5 ring-1 ring-zinc-200"
    >
      <span className="grid size-8 place-items-center rounded-md bg-accent-50 text-accent-600">
        <Icon icon={Csv01Icon} size={16} />
      </span>
      <div className="text-[12px]">
        <p className="font-medium text-zinc-800">leads.csv</p>
        <p className="text-zinc-500 tabular-nums">248 found · 12 duplicates removed</p>
      </div>
    </div>
  );
}

export function FindVisual() {
  return (
    <div aria-hidden className="space-y-2">
      <div className="flex h-8 items-center gap-2 rounded-md bg-zinc-100 px-2.5 text-[12px] text-zinc-600">
        <Icon icon={Search01Icon} size={13} className="text-zinc-400" />
        northwind
      </div>
      <div className="flex items-center gap-2 px-1 text-[12px] text-zinc-800">
        <Icon icon={StarIcon} size={13} fill="currentColor" className="text-amber-400" />
        <span className="rounded-[3px] bg-accent-100">maya.chen@northwind</span>.io
      </div>
    </div>
  );
}
