import {
  Cancel01Icon,
  FilterHorizontalIcon,
  StarIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import type { SentOutcome } from "@reachbox/shared";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components";
import { useDismiss } from "@/hooks";
import { cn } from "@/lib";
import { activeFilterCount, type ListSearch } from "../emails";

const outcomes: { value: SentOutcome | undefined; label: string; dot?: string }[] = [
  { value: undefined, label: "All" },
  { value: "sent", label: "Sent", dot: "bg-emerald-500" },
  { value: "failed", label: "Failed", dot: "bg-red-500" },
];

/** Starred filter on both lists; sent/failed only on the Sent list. Lives in the URL. */
export function FilterMenu({ listPath }: { listPath: "/scheduled" | "/sent" }) {
  const search: ListSearch = useSearch({ strict: false });
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  useDismiss(wrapper, open, () => setOpen(false));

  const count = activeFilterCount(search);
  const apply = (patch: Partial<ListSearch>) =>
    navigate({ to: listPath, search: { ...search, ...patch, page: undefined } });

  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <div ref={wrapper} className="relative shrink-0">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium transition-colors",
            count || open
              ? "bg-zinc-100 text-zinc-900"
              : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
          )}
        >
          <Icon icon={FilterHorizontalIcon} size={15} />
          <span className="hidden sm:inline">Filter</span>
          {count > 0 && (
            <span className="grid min-w-4 place-items-center rounded-full bg-accent-600 px-1 text-[11px] leading-4 font-semibold text-white tabular-nums">
              {count}
            </span>
          )}
        </button>

        {open && (
          <div
            role="menu"
            aria-label="Filters"
            className="absolute top-full left-0 z-30 mt-1.5 w-52 animate-fade-in rounded-lg bg-white p-1 shadow-lg ring-1 ring-zinc-200"
          >
            <MenuItem
              role="menuitemcheckbox"
              checked={!!search.starred}
              onSelect={() => apply({ starred: search.starred ? undefined : true })}
            >
              <Icon
                icon={StarIcon}
                size={15}
                fill={search.starred ? "currentColor" : "none"}
                className={search.starred ? "text-amber-400" : "text-zinc-500"}
              />
              Starred only
            </MenuItem>

            {listPath === "/sent" && (
              <div role="group" aria-label="Status" className="mt-1 border-t border-zinc-100 pt-1">
                {outcomes.map((o) => (
                  <MenuItem
                    key={o.label}
                    role="menuitemradio"
                    checked={search.outcome === o.value}
                    onSelect={() => apply({ outcome: o.value })}
                  >
                    <span
                      aria-hidden
                      className={cn("size-1.5 rounded-full", o.dot ?? "bg-zinc-300")}
                    />
                    {o.label === "All" ? "All statuses" : o.label}
                  </MenuItem>
                ))}
              </div>
            )}

            {count > 0 && (
              <div className="mt-1 border-t border-zinc-100 pt-1">
                <MenuItem
                  role="menuitem"
                  onSelect={() => {
                    apply({ starred: undefined, outcome: undefined });
                    setOpen(false);
                  }}
                >
                  <span className="pl-5 text-zinc-600">Clear filters</span>
                </MenuItem>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active filters stay visible as removable chips. */}
      {search.starred && (
        <FilterChip label="Starred" onRemove={() => apply({ starred: undefined })} />
      )}
      {listPath === "/sent" && search.outcome && (
        <FilterChip
          label={search.outcome === "failed" ? "Failed" : "Sent"}
          onRemove={() => apply({ outcome: undefined })}
        />
      )}
    </div>
  );
}

function MenuItem({
  role,
  checked,
  onSelect,
  children,
}: {
  role: "menuitem" | "menuitemcheckbox" | "menuitemradio";
  checked?: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={role === "menuitem" ? undefined : checked}
      onClick={onSelect}
      className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-800 hover:bg-zinc-100"
    >
      {children}
      {checked && <Icon icon={Tick02Icon} size={14} className="ml-auto text-accent-600" />}
    </button>
  );
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="hidden h-7 items-center gap-1 rounded-md bg-accent-50 pr-1 pl-2 text-[13px] text-accent-700 ring-1 ring-accent-200 ring-inset sm:inline-flex">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="grid size-5 place-items-center rounded text-accent-600 hover:bg-accent-100"
      >
        <Icon icon={Cancel01Icon} size={12} />
      </button>
    </span>
  );
}
