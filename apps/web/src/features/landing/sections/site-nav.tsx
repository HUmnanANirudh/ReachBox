import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { buttonStyles, Icon, Logo } from "@/components";
import { cn } from "@/lib";
import { NAV_IDS, NAV_LINKS, PRIMARY_CTA } from "../content";
import { useActiveSection, useScrolled } from "../hooks";
import { NavLink } from "../ui";

export function SiteNav() {
  const scrolled = useScrolled();
  const active = useActiveSection(NAV_IDS);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "pointer-events-none sticky top-0 z-50 px-3 transition-[padding] duration-300 ease-out motion-reduce:transition-none",
        scrolled && "pt-3",
      )}
    >
      <div
        className={cn(
          "pointer-events-auto relative mx-auto transition-[max-width,background-color,box-shadow,border-radius] duration-300 ease-out motion-reduce:transition-none",
          scrolled
            ? "max-w-3xl rounded-full bg-white/80 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.18)] ring-1 ring-zinc-200/80 backdrop-blur-md"
            : "max-w-6xl rounded-none bg-white/0",
        )}
      >
        <nav
          aria-label="Main"
          className={cn(
            "grid grid-cols-[1fr_auto_1fr] items-center transition-[height,padding] duration-300 ease-out motion-reduce:transition-none",
            scrolled ? "h-14 pr-2 pl-4" : "h-16 px-3",
          )}
        >
          <a href="#top" aria-label="ReachBox, back to top" className="flex w-fit rounded-md">
            <Logo />
          </a>

          <ul className="hidden items-center md:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <NavLink href={`#${link.id}`} active={active === link.id}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="col-start-3 flex items-center justify-end gap-1.5">
            <Link
              to={PRIMARY_CTA.to}
              className={buttonStyles({ className: cn(scrolled && "rounded-full!") })}
            >
              {PRIMARY_CTA.label}
            </Link>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((o) => !o)}
              className="grid size-9 place-items-center rounded-full text-zinc-700 hover:bg-zinc-100 md:hidden"
            >
              <Icon icon={menuOpen ? Cancel01Icon : Menu01Icon} size={20} />
            </button>
          </div>
        </nav>

        {menuOpen && <MobileMenu active={active} onNavigate={() => setMenuOpen(false)} />}
      </div>
    </header>
  );
}

function MobileMenu({ active, onNavigate }: { active: string | null; onNavigate: () => void }) {
  return (
    <div
      id="mobile-nav"
      className="absolute inset-x-0 top-full mt-2 animate-fade-in rounded-2xl bg-white p-2 shadow-lg ring-1 ring-zinc-200 md:hidden"
    >
      <ul>
        {NAV_LINKS.map((link) => (
          <li key={link.id}>
            <NavLink
              href={`#${link.id}`}
              size="lg"
              active={active === link.id}
              onClick={onNavigate}
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
