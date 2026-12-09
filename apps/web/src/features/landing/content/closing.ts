import { NAV_LINKS } from "./nav";

export const CLOSING = {
  title: "Write it once. Let the schedule do the rest.",
  lead: "Sign in with Google, upload a lead file and schedule your first campaign in minutes.",
} as const;

export const FOOTER = {
  tagline: "Open-source cold email scheduler.",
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
