import { useSmoothAnchorScroll } from "./hooks";
import {
  FaqThread,
  FeatureBento,
  Hero,
  HowItWorks,
  Integrations,
  Pricing,
  ProofStrip,
  SiteFooter,
  SiteNav,
  Testimonials,
} from "./sections";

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
      </main>
      <SiteFooter />
    </div>
  );
}
