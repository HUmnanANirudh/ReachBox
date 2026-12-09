import { Link } from "@tanstack/react-router";
import { buttonStyles } from "@/components";
import { CLOSING, PRIMARY_CTA } from "../content";
import { Container, PageSection } from "../ui";
export function FinalCta() {
  return (
    <PageSection labelledBy="cta-heading" className="pb-24 md:pb-32">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-zinc-950 px-6 py-16 text-center sm:px-12 md:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_0%,rgb(91_91_214/0.45),transparent_70%)]"
          />
          <div className="relative">
            <h2
              id="cta-heading"
              className="mx-auto max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-balance text-white md:text-4xl"
            >
              {CLOSING.title}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-pretty text-zinc-400">{CLOSING.lead}</p>
            <Link
              to={PRIMARY_CTA.to}
              className={buttonStyles({
                size: "lg",
                variant: "secondary",
                className: "mt-8 px-6 ring-0",
              })}
            >
              {PRIMARY_CTA.label}
            </Link>
          </div>
        </div>
      </Container>
    </PageSection>
  );
}
