import { Logo } from "@/components";
import { FOOTER } from "../content";
import { Container } from "../ui";

// Evaluated once per page load, not on every render.
const YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200">
      <Container className="grid gap-10 py-12 sm:grid-cols-[1fr_auto_auto] sm:gap-16">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-zinc-500">{FOOTER.tagline}</p>
        </div>
        {FOOTER.columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="text-sm font-medium text-zinc-900">{col.title}</p>
            <ul className="mt-3 space-y-2">
              {col.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-zinc-600 hover:text-zinc-900">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <Container className="border-t border-zinc-100 py-6 text-xs text-zinc-500">
        © {YEAR} ReachBox
      </Container>
    </footer>
  );
}
