import { NAV_LINKS } from "./nav";

export const FOOTER = {
  tagline: "Open-source cold email scheduler. Write it once, let the schedule do the rest.",
  columns: [
    { title: "Product", links: NAV_LINKS.map((l) => ({ label: l.label, href: `#${l.id}` })) },
    {
      title: "Try it",
      links: [
        { label: "Live demo", href: "/scheduled" },
        { label: "Sign in", href: "/login" },
      ],
    },
  ],
} as const;
