import { useSmoothAnchorScroll } from "./hooks";
import {
  FaqThread,
  FeatureBento,
  FinalCta,
  Hero,
  HowItWorks,
  Integrations,
  Pricing,
  ProofStrip,
  SiteFooter,
  SiteNav,
  Testimonials,
} from "./sections";

/** Composition only: each section owns its markup; copy lives in ./content. */
export function LandingPage() {
  useSmoothAnchorScroll();
  return (
    <div id="top" className="min-h-dvh bg-white">
      <SiteNav />
      <main>
        <Hero />
        <ProofStrip />
        <HowItWorks />
        <FeatureBento />
        <Integrations />
        <Testimonials />
        <Pricing />
        <FaqThread />
        <FinalCta />
      </main>
      <SiteFooter />
    </div>
  );
}
