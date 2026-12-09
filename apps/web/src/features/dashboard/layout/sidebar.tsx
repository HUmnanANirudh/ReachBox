import { Clock01Icon, Logout01Icon, PencilEdit02Icon, SentIcon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Link, useNavigate } from "@tanstack/react-router";
import { buttonStyles, Icon, Logo, UserAvatar } from "@/components";
import { useEmailCounts } from "@/hooks";
import { cn } from "@/lib";
import { mockUser } from "@/mocks";
import type { ListPath } from "../emails";

interface NavItem {
  to: ListPath;
  label: string;
  icon: IconSvgElement;
  countKey: "scheduled" | "sent";
}

const nav: NavItem[] = [
  { to: "/scheduled", label: "Scheduled", icon: Clock01Icon, countKey: "scheduled" },
  { to: "/sent", label: "Sent", icon: SentIcon, countKey: "sent" },
];

export function Sidebar({ className }: { className?: string }) {
  const { data: counts } = useEmailCounts();
  const navigate = useNavigate();

  return (
    <aside className={cn("flex w-60 flex-col border-r border-zinc-200 bg-zinc-50/60", className)}>
      <div className="flex h-14 items-center px-4">
        <Link to="/" aria-label="ReachBox home" className="rounded-md">
          <Logo />
        </Link>
      </div>

      <div className="px-3">
        <Link
          to="/compose"
          className={buttonStyles({ className: "w-full justify-start" })}
          activeProps={{ "aria-current": "page" }}
        >
          <Icon icon={PencilEdit02Icon} />
          Compose
        </Link>
      </div>

      <nav aria-label="Mailboxes" className="mt-4 flex flex-col gap-0.5 px-3">
        {nav.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="group flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm text-zinc-600 transition-colors hover:bg-zinc-200/50 hover:text-zinc-900 data-[status=active]:bg-zinc-200/70 data-[status=active]:font-medium data-[status=active]:text-zinc-900"
          >
            <Icon
              icon={item.icon}
              className="text-zinc-500 group-data-[status=active]:text-zinc-900"
            />
            <span className="flex-1">{item.label}</span>
            <span className="text-xs text-zinc-500 tabular-nums">{counts?.[item.countKey]}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-auto flex h-16 shrink-0 items-center border-t border-zinc-200 px-3">
        <div className="flex w-full items-center gap-2.5 rounded-md px-1.5">
          <UserAvatar name={mockUser.name} size={30} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-zinc-900">{mockUser.name}</p>
            <p className="truncate text-xs text-zinc-500">{mockUser.email}</p>
          </div>
          <button
            type="button"
            aria-label="Log out"
            title="Log out"
            onClick={() => navigate({ to: "/" })}
            className={buttonStyles({
              variant: "ghost",
              size: "sm",
              className: "size-8 px-0 text-zinc-500",
            })}
          >
            <Icon icon={Logout01Icon} />
          </button>
        </div>
      </div>
    </aside>
  );
}
