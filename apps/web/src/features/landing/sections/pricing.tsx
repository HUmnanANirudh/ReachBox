import { useState } from "react";
import { PlanCompare } from "../components";
import { PRICING, type Billing } from "../content";
import { Container, PageSection, PriceCard, SectionHeading, SegmentedControl } from "../ui";

const BILLING_OPTIONS = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
] as const;

export function Pricing() {
  const [billing, setBilling] = useState<Billing>("monthly");
  return (
    <PageSection id="pricing" labelledBy="pricing-heading" className="bg-zinc-50/70 py-24 md:py-32">
      <Container>
        <SectionHeading id="pricing-heading" title={PRICING.title} align="center" />
        <div className="mt-8 flex flex-col items-center gap-2">
          <SegmentedControl
            label="Billing period"
            value={billing}
            options={BILLING_OPTIONS}
            onChange={setBilling}
          />
          <p className="text-[13px] text-zinc-500">Yearly billing: {PRICING.yearlyNote}.</p>
        </div>

        <div className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-3">
          {PRICING.tiers.map((tier) => {
            const amount = billing === "yearly" ? tier.monthly * 10 : tier.monthly;
            return (
              <PriceCard
                key={tier.name}
                {...tier}
                price={amount === 0 ? "Free" : `$${amount}`}
                period={amount === 0 ? "forever" : billing === "yearly" ? "/ year" : "/ month"}
              />
            );
          })}
        </div>

        <PlanCompare />
      </Container>
    </PageSection>
  );
}
