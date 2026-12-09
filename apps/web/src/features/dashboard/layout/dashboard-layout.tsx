import { Menu01Icon } from "@hugeicons/core-free-icons";
import { Outlet, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Icon } from "@/components";
import { cn } from "@/lib";
import { FilterMenu } from "./filter-menu";
import { SearchBar } from "./search-bar";
import { Sidebar } from "./sidebar";

export function DashboardLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  // The mobile drawer remembers which page it was opened on, so navigating closes it.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const menuOpen = openedOn === pathname;
  const setMenuOpen = (open: boolean) => setOpenedOn(open ? pathname : null);
  const showSearch = pathname !== "/compose";
  // Searching from an open email goes back to the list it came from.
  const listPath = pathname.startsWith("/sent") ? "/sent" : "/scheduled";

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar className="hidden md:flex" />

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-40 md:hidden", !menuOpen && "pointer-events-none")}>
        <div
          onClick={() => setMenuOpen(false)}
          className={cn(
            "absolute inset-0 bg-zinc-900/20 transition-opacity",
            menuOpen ? "opacity-100" : "opacity-0",
          )}
        />
        <Sidebar
          className={cn(
            "relative h-full bg-white transition-transform duration-200 ease-out",
            menuOpen ? "translate-x-0 shadow-xl" : "-translate-x-full",
          )}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200 px-4 md:px-6">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
            className="grid size-8 place-items-center rounded-md text-zinc-600 hover:bg-zinc-100 md:hidden"
          >
            <Icon icon={Menu01Icon} size={18} />
          </button>
          {showSearch && <SearchBar key={listPath} listPath={listPath} />}
          {pathname === listPath && <FilterMenu key={listPath} listPath={listPath} />}
          <span className="ml-auto hidden rounded-full bg-zinc-100 px-2.5 py-1 text-xs text-zinc-500 sm:inline">
            Prototype · sample data
          </span>
        </div>
        <main className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
