import { cn } from "@/lib";

/** Large plain step numeral ("01"). Ink when active, quiet otherwise. */
export function StepNumber({ n, active }: { n: number; active?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "block text-6xl leading-none font-semibold tracking-[-0.05em] tabular-nums transition-colors duration-300 md:text-7xl",
        active ? "text-zinc-900" : "text-zinc-200",
      )}
    >
      {String(n).padStart(2, "0")}
    </span>
  );
}
