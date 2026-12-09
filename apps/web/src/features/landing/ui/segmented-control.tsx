import { cn } from "@/lib";

/** Pill-shaped radio group (e.g. Monthly / Yearly). */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-zinc-100 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex h-8 items-center rounded-full px-4 text-sm font-medium transition-[background-color,color,box-shadow] duration-150",
            value === o.value
              ? "bg-white text-zinc-900 shadow-[0_1px_2px_rgb(0_0_0/0.08)] ring-1 ring-zinc-200/80"
              : "text-zinc-600 hover:text-zinc-900",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
