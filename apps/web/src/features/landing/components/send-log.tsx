import { Alert02Icon, Clock01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components";
import { cn } from "@/lib";
import type { CompareRow } from "../content";

const status = {
  sent: { icon: Tick02Icon, text: "Sent", className: "text-emerald-700" },
  failed: { icon: Alert02Icon, text: "Refused", className: "text-red-700" },
  scheduled: { icon: Clock01Icon, text: "Queued", className: "text-accent-700" },
} as const;

/** A small send log: recipient, time, outcome. Used by the compare section. */
export function SendLog({
  label,
  caption,
  rows,
  tone,
}: {
  label: string;
  caption: string;
  rows: readonly CompareRow[];
  tone: "bad" | "good";
}) {
  return (
    <div
      className={cn(
        "rounded-2xl p-5 ring-1 sm:p-6",
        // Opaque: the "before" panel sits on top of the "after" panel in the slider.
        tone === "bad" ? "bg-red-50 ring-red-100" : "bg-white ring-zinc-200",
      )}
    >
      {/* Headers sit on opposite sides so both stay readable with the slider centered. */}
      <div className={cn("max-w-[46%]", tone === "good" && "ml-auto text-right")}>
        <p className="text-sm font-semibold text-zinc-900">{label}</p>
        <p className="mt-0.5 text-[13px] text-zinc-600">{caption}</p>
      </div>
      <ul className="mt-4 divide-y divide-zinc-200/70 rounded-xl bg-white ring-1 ring-zinc-200/80">
        {rows.map((row) => {
          const s = status[row.status];
          return (
            // Mirrored rows: each side keeps its status on its outer edge, so both
            // outcomes stay visible with the slider in the middle.
            <li
              key={row.to}
              className={cn(
                "flex items-center justify-end gap-3 px-3.5 py-2.5 text-[13px]",
                tone === "bad" && "flex-row-reverse",
              )}
            >
              <span
                className={cn(
                  // Phones show only outcomes; addresses would be cut by the divider.
                  "hidden min-w-0 flex-1 truncate text-zinc-800 sm:block",
                  tone === "bad" && "text-right",
                )}
              >
                {row.to}
              </span>
              <span className="hidden text-zinc-500 tabular-nums sm:inline">{row.time}</span>
              <span
                className={cn(
                  "inline-flex w-24 items-center gap-1",
                  tone === "bad" ? "justify-start" : "justify-end",
                  s.className,
                )}
              >
                <Icon icon={s.icon} size={14} />
                {s.text}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 min-h-4 max-w-[46%] text-xs text-red-700">
        {rows.find((r) => r.note)?.note && `SMTP: ${rows.find((r) => r.note)!.note}`}
      </p>
    </div>
  );
}
