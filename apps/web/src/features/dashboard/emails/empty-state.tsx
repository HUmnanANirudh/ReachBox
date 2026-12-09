import type { IconSvgElement } from "@hugeicons/react";
import type { ReactNode } from "react";
import { Icon } from "@/components";

interface EmptyStateProps {
  icon: IconSvgElement;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center px-6 py-24 text-center">
      <span className="grid size-10 place-items-center rounded-xl bg-zinc-50 text-zinc-500 ring-1 ring-zinc-200/80">
        <Icon icon={icon} size={20} />
      </span>
      <h2 className="mt-4 text-sm font-semibold text-zinc-900">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-pretty text-zinc-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
