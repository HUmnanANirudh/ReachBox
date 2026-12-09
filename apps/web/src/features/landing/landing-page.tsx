import { useSmoothAnchorScroll } from "./hooks";
import { FinalCta, Hero, HowItWorks, SiteFooter, SiteNav } from "./sections";

/** Composition only: each section owns its markup and data. */
export function LandingPage() {
  useSmoothAnchorScroll();
  return (
    <div id="top" className="min-h-dvh bg-white">
      <SiteNav />
      <main>
        <Hero />
        <HowItWorks />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
