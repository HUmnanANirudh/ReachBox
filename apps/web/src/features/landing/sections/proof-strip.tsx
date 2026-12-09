import { PROOF } from "../content";
import { useInView } from "../hooks";
import { BrandMark, Container } from "../ui";
import "./proof-strip.css";

export function ProofStrip() {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <section aria-label="Built with" className="border-y border-zinc-100 py-12">
      <Container>
        <p className="text-center text-sm text-zinc-500">{PROOF.label}</p>

        <div ref={ref} data-paused={!inView} className="marquee mt-7 overflow-hidden">
          <ul className="marquee-track flex w-max">
            {[0, 1].map((copy) =>
              PROOF.logos.map((icon) => (
                <li
                  key={`${copy}-${icon.slug}`}
                  aria-hidden={copy === 1 || undefined}
                  className="flex items-center gap-2.5 px-8 text-zinc-400"
                >
                  <BrandMark icon={icon} size={22} />
                  <span className="text-[15px] font-medium text-zinc-500">{icon.title}</span>
                </li>
              )),
            )}
          </ul>
        </div>
      </Container>
    </section>
  );
}
