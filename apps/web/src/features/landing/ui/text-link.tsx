import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Icon } from "@/components";
import { cn } from "@/lib";

/** Secondary action as a quiet text link with an arrow that nudges on hover. */
export function TextLink({
  to,
  className,
  children,
}: {
  to: LinkProps["to"];
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "group inline-flex items-center gap-1 rounded-md text-sm font-medium text-zinc-700 transition-colors hover:text-zinc-950",
        className,
      )}
    >
      {children}
      <Icon
        icon={ArrowRight01Icon}
        size={15}
        className="transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </Link>
  );
}
