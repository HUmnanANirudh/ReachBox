import { Clock01Icon, DashboardSpeed01Icon, FileUploadIcon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";

// Landing page copy and data. Sections render it; nothing here renders.

/** In-page sections, in scroll order. Ids must match the section elements. */
export const NAV_LINKS = [
  { id: "how-it-works", label: "How it works" },
  { id: "features", label: "Features" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
] as const;

export const NAV_IDS = NAV_LINKS.map((l) => l.id);

export const PRIMARY_CTA = { label: "Start free", to: "/login" } as const;

export const STEPS: { icon: IconSvgElement; title: string; body: string }[] = [
  {
    icon: FileUploadIcon,
    title: "Upload your leads",
    body: "Drop in a CSV or text file. ReachBox picks up every address and tells you how many it found before anything is scheduled.",
  },
  {
    icon: DashboardSpeed01Icon,
    title: "Set the pace",
    body: "Choose a start time, a delay between emails and an hourly limit. You see when the last email will go out before you commit.",
  },
  {
    icon: Clock01Icon,
    title: "It sends on schedule",
    body: "Each email goes out at its own time, even across restarts. Over the hourly limit? The rest move to the next hour instead of failing.",
  },
];

export const HERO = {
  title: "Cold email, sent on schedule.",
  lead: "Upload a lead list and write one email. ReachBox sends each one at its own time, within your hourly limits, and never twice.",
  secondary: { label: "Try the live demo", to: "/scheduled" }
} as const;
