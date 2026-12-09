import type { ReactNode } from "react";
import { cn } from "@/lib";

/** Short, declarative section title (ends with a full stop) plus an optional one-line lead. */
export function SectionHeading({
  id,
  title,
  lead,
  align = "start",
  className,
}: {
  id: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "start" | "center";
  className?: string;
}) {
  return (
    <div className={cn(align === "center" && "mx-auto text-center", "max-w-2xl", className)}>
      <h2
        id={id}
        className="text-2xl font-semibold tracking-[-0.025em] text-balance text-zinc-900 md:text-3xl"
      >
        {title}
      </h2>
      {lead && <p className="mt-3 text-pretty text-zinc-600">{lead}</p>}
    </div>
  );
}
