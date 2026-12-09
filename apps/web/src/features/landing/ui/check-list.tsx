import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components";
import { cn } from "@/lib";

/** Inline row of short facts, each with a check mark. */
export function CheckList({ items, className }: { items: readonly string[]; className?: string }) {
  return (
    <ul
      className={cn(
        "flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] text-zinc-600",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item} className="inline-flex items-center gap-1.5">
          <Icon icon={Tick02Icon} size={14} className="text-accent-600" />
          {item}
        </li>
      ))}
    </ul>
  );
}
