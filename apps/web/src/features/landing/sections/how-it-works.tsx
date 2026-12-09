import { Icon } from "@/components";
import { STEPS } from "../content";
import { Container, PageSection, SectionHeading } from "../ui";

// Placeholder: replaced by section 4 (sticky-scroll walkthrough).
export function HowItWorks() {
  return (
    <PageSection id="how-it-works" labelledBy="how-heading" className="py-28">
      <Container width="narrow">
        <SectionHeading id="how-heading" title="From lead list to sent, without babysitting." />
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
          {STEPS.map((step) => (
            <li key={step.title}>
              <Icon icon={step.icon} size={20} className="text-accent-600" />
              <h3 className="mt-4 text-[15px] font-semibold text-zinc-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-zinc-600">{step.body}</p>
            </li>
          ))}
        </ol>
      </Container>
    </PageSection>
  );
}
