import type { ReactNode } from "react";
import { cn } from "@/lib";

/** In-page anchor used in the nav and mobile menu. */
export function NavLink({
  href,
  size = "md",
  onClick,
  children,
}: {
  href: string;
  size?: "md" | "lg";
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={cn(
        "block rounded-full text-zinc-600 transition-colors hover:text-zinc-900",
        size === "md" ? "px-3 py-1.5 text-sm" : "px-3 py-2.5 text-[15px] hover:bg-zinc-100",
      )}
    >
      {children}
    </a>
  );
}
