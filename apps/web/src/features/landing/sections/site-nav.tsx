import { Cancel01Icon, Menu01Icon } from "@hugeicons/core-free-icons";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { buttonStyles, Icon, Logo } from "@/components";
import { cn } from "@/lib";

/** In-page sections, in scroll order. Ids must match the section elements. */
export const NAV_LINKS = [
  { id: "how-it-works", label: "How it works" },
  { id: "features", label: "Features" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
] as const;

type SectionId = (typeof NAV_LINKS)[number]["id"];

/** Section currently under the nav, for the link highlight. */
function useActiveSection(): SectionId | null {
  const [active, setActive] = useState<SectionId | null>(null);
  useEffect(() => {
    const els = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => !!el,
    );
    if (!els.length) return;
    // A thin band just below the nav: whichever section crosses it is "current".
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SectionId);
        }
      },
      { rootMargin: "-72px 0px -70% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return active;
}

export function SiteNav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const active = useActiveSection();

  // The bottom rule appears once the page scrolls: an observer, not a scroll listener.
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry!.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <>
      <div ref={sentinel} aria-hidden className="absolute top-0 h-px w-px" />
      <header
        className={cn(
          "sticky top-0 z-50 border-b bg-white/80 backdrop-blur-md transition-colors duration-200",
          scrolled || menuOpen ? "border-zinc-200/80" : "border-transparent",
        )}
      >
        <nav
          aria-label="Main"
          className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-6"
        >
          <a href="#top" aria-label="ReachBox, back to top" className="flex rounded-md">
            <Logo />
          </a>

          <ul className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  aria-current={active === link.id ? "location" : undefined}
                  className="rounded-md px-3 py-2 text-sm text-zinc-600 transition-colors hover:text-zinc-900 aria-[current=location]:text-zinc-900"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <Link to="/login" className={buttonStyles()}>
              Start free
            </Link>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((o) => !o)}
              className="grid size-9 place-items-center rounded-md text-zinc-700 hover:bg-zinc-100 md:hidden"
            >
              <Icon icon={menuOpen ? Cancel01Icon : Menu01Icon} size={20} />
            </button>
          </div>
        </nav>

        {menuOpen && (
          <div id="mobile-nav" className="border-t border-zinc-200/80 md:hidden">
            <ul className="mx-auto flex max-w-6xl flex-col px-3 py-2">
              {NAV_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-md px-3 py-2.5 text-[15px] text-zinc-700 hover:bg-zinc-100"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>
    </>
  );
}
