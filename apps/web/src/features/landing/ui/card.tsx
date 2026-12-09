import type { ReactNode } from "react";
import { cn } from "@/lib";

/** The landing page's one card surface. Use only where grouping earns it. */
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("rounded-2xl bg-white ring-1 ring-zinc-200/80", className)}>{children}</div>
  );
}
