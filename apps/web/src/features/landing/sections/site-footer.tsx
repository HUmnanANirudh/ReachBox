import { ArrowUp01Icon } from "@hugeicons/core-free-icons";
import { Link } from "@tanstack/react-router";
import { Icon, Logo, buttonStyles } from "@/components";
import { FOOTER, PRIMARY_CTA } from "../content";
import { Container } from "../ui";

// Evaluated once per page load, not on every render.
const YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="overflow-hidden border-t border-zinc-200 bg-zinc-50/70">
      <Container className="grid grid-cols-2 gap-12 pt-16 pb-10 md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-20">
        <div className="col-span-2 max-w-xs md:col-span-1">
          <Logo size={28} />
          <p className="mt-4 text-sm leading-relaxed text-pretty text-zinc-500">{FOOTER.tagline}</p>
          <Link to={PRIMARY_CTA.to} className={buttonStyles({ className: "mt-6" })}>
            {PRIMARY_CTA.label}
          </Link>
        </div>

        {FOOTER.columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="text-xs font-medium tracking-wide text-zinc-400 uppercase">{col.title}</p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-zinc-600 transition-colors hover:text-zinc-900"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>

      <Container className="flex items-center justify-between border-t border-zinc-200/70 py-5 text-[13px] text-zinc-500">
        <p>© {YEAR} ReachBox</p>
        <a href="#top" className="inline-flex items-center gap-1.5 hover:text-zinc-900">
          Back to top
          <Icon icon={ArrowUp01Icon} size={14} />
        </a>
      </Container>

      {/* Oversized wordmark, fading out at the bottom edge. */}
      <div aria-hidden className="select-none">
        <Container>
          <p className="-mb-[0.22em] bg-linear-to-b from-zinc-300/80 to-transparent bg-clip-text text-center text-[clamp(4.5rem,19vw,16rem)] leading-none font-semibold tracking-[-0.06em] text-transparent">
            ReachBox
          </p>
        </Container>
      </div>
    </footer>
  );
}
