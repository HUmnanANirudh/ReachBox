// In-page sections, in scroll order. Ids must match the section elements.
export const NAV_LINKS = [
  { id: "how-it-works", label: "How it works" },
  { id: "features", label: "Features" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
] as const;

export const NAV_IDS = NAV_LINKS.map((l) => l.id);

/** One label for the main action everywhere on the page. */
export const PRIMARY_CTA = { label: "Start free", to: "/login" } as const;
