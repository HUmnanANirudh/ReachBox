import type { ReactNode } from "react";
import { cn } from "@/lib";

/** Message bubble: "them" on the left in grey, "me" on the right in the accent. */
export function ChatBubble({
  side,
  className,
  children,
}: {
  side: "them" | "me";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "w-fit max-w-[85%] rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed text-pretty",
        side === "them"
          ? "rounded-bl-md bg-zinc-100 text-zinc-800"
          : "ml-auto rounded-br-md bg-accent-600 text-white",
        className,
      )}
    >
      {children}
    </div>
  );
}
