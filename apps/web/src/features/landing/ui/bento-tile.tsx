import type { ReactNode } from "react";
import { cn } from "@/lib";
import { Card } from "./card";

/** Feature tile: visual on top, title and one sentence below. No buttons inside. */
export function BentoTile({
  title,
  body,
  visual,
  className,
}: {
  title: string;
  body: string;
  visual: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("flex flex-col p-6", className)}>
      <div className="flex flex-1 flex-col justify-center">{visual}</div>
      <h3 className="mt-6 text-[15px] font-semibold text-zinc-900">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-pretty text-zinc-600">{body}</p>
    </Card>
  );
}
