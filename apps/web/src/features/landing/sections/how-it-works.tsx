import { cn } from "@/lib";
import { StepScreen } from "../components";
import { HOW_IT_WORKS } from "../content";
import { useActiveStep } from "../hooks";
import { Container, KeyCap, PageSection, SectionHeading, WindowFrame } from "../ui";

/**
 * Sticky scroll: steps scroll on the left while the product screen on the right stays
 * put and swaps to match. Phones get each screen inline under its step instead.
 */
export function HowItWorks() {
  const { steps } = HOW_IT_WORKS;
  const { active, register } = useActiveStep(steps.length);

  return (
    <PageSection
      id="how-it-works"
      labelledBy="how-heading"
      className="bg-zinc-50/70 py-24 md:py-32"
    >
      <Container>
        <SectionHeading id="how-heading" title={HOW_IT_WORKS.title} />

        <div className="mt-12 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <ol>
            {steps.map((step, i) => (
              <li
                key={step.id}
                ref={register(i)}
                className="py-6 lg:flex lg:min-h-[55vh] lg:flex-col lg:justify-center lg:py-0"
              >
                <KeyCap active={active === i}>{String(i + 1).padStart(2, "0")}</KeyCap>
                <h3
                  className={cn(
                    "mt-4 text-xl font-semibold tracking-[-0.02em] transition-colors duration-200",
                    active === i ? "text-zinc-900" : "text-zinc-900 lg:text-zinc-400",
                  )}
                >
                  {step.title}
                </h3>
                <p className="mt-2 max-w-md text-pretty text-zinc-600">{step.body}</p>
                <WindowFrame className="mt-6 lg:hidden">
                  <StepScreen step={step.id} />
                </WindowFrame>
              </li>
            ))}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-[calc(50vh-13rem)]">
              <WindowFrame className="relative">
                {/* Stack all screens; only the active one is visible (crossfade). */}
                <div className="grid">
                  {steps.map((step, i) => (
                    <div
                      key={step.id}
                      className={cn(
                        "col-start-1 row-start-1 transition-opacity duration-300 motion-reduce:transition-none",
                        active === i ? "opacity-100" : "opacity-0",
                      )}
                    >
                      <StepScreen step={step.id} />
                    </div>
                  ))}
                </div>
              </WindowFrame>
            </div>
          </div>
        </div>
      </Container>
    </PageSection>
  );
}
