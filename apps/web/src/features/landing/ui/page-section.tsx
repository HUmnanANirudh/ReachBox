import type { ReactNode } from "react";
import { cn } from "@/lib";

/** A landing section. `id` makes it a nav target; scroll-margin clears the sticky nav. */
export function PageSection({
  id,
  labelledBy,
  className,
  children,
}: {
  id?: string;
  labelledBy?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("scroll-mt-24", className)}>
      {children}
    </section>
  );
}
