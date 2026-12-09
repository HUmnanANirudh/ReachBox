import { cn } from "@/lib";
import { StepScreen } from "../components";
import { HOW_IT_WORKS } from "../content";
import { useActiveStep } from "../hooks";
import { Container, PageSection, SectionHeading, StepNumber, WindowFrame } from "../ui";
import "./how-it-works.css";

/**
 * Sticky scroll: step cards scroll on the left while the product screen on the right
 * stays put and swaps to match. Phones get each screen inline under its step.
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
          <ol className="space-y-6 lg:space-y-0">
            {steps.map((step, i) => (
              <li
                key={step.id}
                ref={register(i)}
                className="lg:flex lg:min-h-[60vh] lg:flex-col lg:justify-center"
              >
                <StepText n={i + 1} title={step.title} body={step.body} active={active === i} />
                <WindowFrame className="mt-6 lg:hidden">
                  <StepScreen step={step.id} active={active === i} />
                </WindowFrame>
              </li>
            ))}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-[calc(50vh-14rem)]">
              <WindowFrame>
                {/* All screens share one grid cell; the active one fades and lifts in. */}
                <div className="grid">
                  {steps.map((step, i) => (
                    <div
                      key={step.id}
                      className={cn(
                        "col-start-1 row-start-1 transition-[opacity,transform] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                        // Outgoing screen leaves fast; incoming waits for it so they never overlap.
                        active === i
                          ? "translate-y-0 scale-100 opacity-100 delay-150 duration-500"
                          : cn(
                              "pointer-events-none scale-[0.98] opacity-0 duration-150",
                              i < active ? "-translate-y-3" : "translate-y-3",
                            ),
                      )}
                    >
                      <StepScreen step={step.id} active={active === i} />
                    </div>
                  ))}
                </div>
              </WindowFrame>
              <StepProgress count={steps.length} active={active} />
            </div>
          </div>
        </div>
      </Container>
    </PageSection>
  );
}

function StepText({
  n,
  title,
  body,
  active,
}: {
  n: number;
  title: string;
  body: string;
  active: boolean;
}) {
  return (
    <div
      className={cn(
        "transition-opacity duration-300 motion-reduce:transition-none",
        !active && "lg:opacity-40",
      )}
    >
      <StepNumber n={n} />
      <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-zinc-900">{title}</h3>
      <p className="mt-2 max-w-md text-pretty text-zinc-600">{body}</p>
    </div>
  );
}

/** Thin segments under the sticky screen: done, current, upcoming. */
function StepProgress({ count, active }: { count: number; active: number }) {
  return (
    <div aria-hidden className="mx-auto mt-5 flex w-40 gap-1.5">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-zinc-200">
          <span
            className={cn(
              "block h-full origin-left rounded-full bg-zinc-900 transition-transform duration-500 motion-reduce:transition-none",
              i <= active ? "scale-x-100" : "scale-x-0",
            )}
          />
        </span>
      ))}
    </div>
  );
}
