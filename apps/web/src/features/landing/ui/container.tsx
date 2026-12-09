import type { ReactNode } from "react";
import { cn } from "@/lib";

const widths = { default: "max-w-6xl", narrow: "max-w-5xl", prose: "max-w-3xl" } as const;

/** Centered page column with the landing page's side padding. */
export function Container({
  width = "default",
  className,
  children,
}: {
  width?: keyof typeof widths;
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("mx-auto w-full px-6", widths[width], className)}>{children}</div>;
}
