import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Link } from "@tanstack/react-router";
import { buttonStyles, Icon } from "@/components";
import { PRIMARY_CTA } from "../content";
import { Container, PageSection } from "../ui";

// Placeholder: replaced by section 10 (final call to action).
export function FinalCta() {
  return (
    <PageSection labelledBy="cta-heading" className="border-t border-zinc-200 bg-zinc-50/70">
      <Container
        width="narrow"
        className="flex flex-col items-start justify-between gap-6 py-16 md:flex-row md:items-center"
      >
        <div>
          <h2 id="cta-heading" className="text-xl font-semibold tracking-[-0.02em] text-zinc-900">
            Schedule your first campaign.
          </h2>
          <p className="mt-1.5 text-sm text-zinc-600">
            Sign in with Google and upload a lead file.
          </p>
        </div>
        <Link to={PRIMARY_CTA.to} className={buttonStyles({ size: "lg" })}>
          {PRIMARY_CTA.label}
          <Icon icon={ArrowRight01Icon} />
        </Link>
      </Container>
    </PageSection>
  );
}
