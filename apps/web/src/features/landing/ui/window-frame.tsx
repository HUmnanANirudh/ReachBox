import type { ReactNode } from "react";
import { cn } from "@/lib";

/** Desktop-app window chrome around a product screen. Decorative only. */
export function WindowFrame({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl bg-white shadow-[0_30px_80px_-30px_rgb(24_24_27/0.35),0_0_0_1px_rgb(24_24_27/0.08)]",
        className,
      )}
    >
      <div className="flex h-9 items-center gap-3 border-b border-zinc-200 bg-zinc-50 px-3.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-red-500" />
          <span className="size-2.5 rounded-full bg-yellow-500" />
          <span className="size-2.5 rounded-full bg-green-500" />
        </span>
        <span className="w-10.5" aria-hidden />
      </div>
      {children}
    </div>
  );
}
