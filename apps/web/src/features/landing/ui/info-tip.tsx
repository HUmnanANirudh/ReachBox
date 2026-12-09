import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { useId } from "react";
import { Icon } from "@/components";

/** Small "i" button that reveals an explanation on hover or keyboard focus. CSS only. */
export function InfoTip({ label, children }: { label: string; children: string }) {
  const id = useId();
  return (
    <span className="group/tip relative inline-flex">
      <button
        type="button"
        aria-label={label}
        aria-describedby={id}
        className="grid size-5 place-items-center rounded-full text-zinc-400 transition-colors hover:text-zinc-700 focus-visible:text-zinc-700"
      >
        <Icon icon={InformationCircleIcon} size={14} />
      </button>
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-full left-1/2 z-20 mb-2 w-60 -translate-x-1/2 rounded-lg bg-zinc-900 px-3 py-2 text-left text-xs leading-relaxed text-zinc-100 opacity-0 shadow-lg transition-opacity duration-150 group-focus-within/tip:visible group-focus-within/tip:opacity-100 group-hover/tip:visible group-hover/tip:opacity-100"
      >
        {children}
      </span>
    </span>
  );
}
