import { ArrowDataTransferHorizontalIcon } from "@hugeicons/core-free-icons";
import { useState, type ReactNode } from "react";
import { Icon } from "@/components";

export function CompareSlider({
  before,
  after,
  label,
}: {
  before: ReactNode;
  after: ReactNode;
  label: string;
}) {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative select-none">
      <div aria-hidden>{after}</div>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
      >
        {before}
      </div>

      {/* Divider + knob (decorative; the range input below is the control). */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-px bg-zinc-900/80"
        style={{ left: `${pos}%` }}
      >
        <span className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-white text-zinc-700 shadow-md ring-1 ring-zinc-200">
          <Icon icon={ArrowDataTransferHorizontalIcon} size={16} />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={label}
        aria-valuetext={`${pos}% before, ${100 - pos}% after`}
        className="peer absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-2xl ring-accent-500 ring-offset-2 peer-focus-visible:ring-2"
      />
    </div>
  );
}
