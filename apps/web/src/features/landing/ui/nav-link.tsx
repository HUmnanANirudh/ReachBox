import type { ReactNode } from "react";
import { cn } from "@/lib";

/** In-page anchor used in the nav and mobile menu. */
export function NavLink({
  href,
  active,
  size = "md",
  onClick,
  children,
}: {
  href: string;
  active?: boolean;
  size?: "md" | "lg";
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      aria-current={active ? "location" : undefined}
      className={cn(
        "block rounded-full text-zinc-600 transition-colors hover:text-zinc-900 aria-[current=location]:bg-zinc-100 aria-[current=location]:text-zinc-900",
        size === "md" ? "px-3 py-1.5 text-sm" : "px-3 py-2.5 text-[15px] hover:bg-zinc-100",
      )}
    >
      {children}
    </a>
  );
}
