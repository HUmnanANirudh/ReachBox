import {
  ArrowRight01Icon,
  Clock01Icon,
  DashboardSpeed01Icon,
  FileUploadIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { buttonStyles, Icon, Logo } from "@/components";
import { ProductPreview } from "./product-preview";
import { SiteNav } from "./sections/site-nav";

/** Smooth in-page anchor scrolling, only on this page and only without reduced motion. */
function useSmoothAnchorScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const html = document.documentElement;
    html.style.scrollBehavior = "smooth";
    return () => {
      html.style.scrollBehavior = "";
    };
  }, []);
}

const steps: { icon: IconSvgElement; title: string; body: string }[] = [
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

export function LandingPage() {
  useSmoothAnchorScroll();
  return (
    <div id="top" className="relative min-h-dvh bg-white">
      <SiteNav />

      <main>
        <section className="mx-auto max-w-6xl px-6 pt-20 pb-16 text-center md:pt-28">
          <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-[-0.035em] text-balance text-zinc-900 md:text-6xl md:leading-[1.05]">
            Cold email that goes out on time, at a safe pace
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-pretty text-zinc-600">
            Upload a lead list, write once, and ReachBox sends each email at its scheduled time
            within your hourly limits. Nothing dropped, nothing sent twice.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link to="/login" className={buttonStyles({ size: "lg" })}>
              Get started
              <Icon icon={ArrowRight01Icon} />
            </Link>
            <Link to="/scheduled" className={buttonStyles({ size: "lg", variant: "secondary" })}>
              See the dashboard
            </Link>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6">
          <ProductPreview />
          <p className="mt-3 text-center text-xs text-zinc-500">Sample data</p>
        </section>

        <section
          id="how-it-works"
          aria-labelledby="how-heading"
          className="mx-auto max-w-5xl scroll-mt-16 px-6 py-28"
        >
          <h2
            id="how-heading"
            className="max-w-md text-2xl font-semibold tracking-[-0.025em] text-balance text-zinc-900"
          >
            From lead list to sent, without babysitting the queue
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
            {steps.map((step) => (
              <li key={step.title}>
                <Icon icon={step.icon} size={20} className="text-accent-600" />
                <h3 className="mt-4 text-[15px] font-semibold text-zinc-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-pretty text-zinc-600">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-zinc-200 bg-zinc-50/70">
          <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-6 py-16 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-semibold tracking-[-0.02em] text-zinc-900">
                Schedule your first campaign
              </h2>
              <p className="mt-1.5 text-sm text-zinc-600">
                Sign in with Google and upload a lead file.
              </p>
            </div>
            <Link to="/login" className={buttonStyles({ size: "lg" })}>
              Get started
              <Icon icon={ArrowRight01Icon} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex max-w-5xl items-center justify-between px-6 py-8 text-[13px] text-zinc-500">
        <Logo size={18} withWordmark={false} />
        <span>ReachBox · open-source email scheduler</span>
      </footer>
    </div>
  );
}
