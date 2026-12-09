import { Link } from "@tanstack/react-router";
import { buttonStyles } from "@/components";
import { ProductPreview } from "../components";
import { HERO, PRIMARY_CTA } from "../content";
import { Container, TextLink, WindowFrame } from "../ui";
import "./hero.css";

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden">
      {/* Faint accent wash behind the product frame. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[38%] -z-10 h-[70%] bg-[radial-gradient(60%_55%_at_50%_45%,var(--color-accent-100),transparent_70%)]"
      />

      <Container className="pt-16 text-center md:pt-24">
        <h1
          id="hero-heading"
          className="mx-auto max-w-3xl text-[2.5rem] leading-[1.05] font-semibold tracking-[-0.04em] text-balance text-zinc-950 md:text-[4rem]"
        >
          {HERO.title}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg text-pretty text-zinc-600">{HERO.lead}</p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <Link to={PRIMARY_CTA.to} className={buttonStyles({ size: "lg", className: "px-5" })}>
            {PRIMARY_CTA.label}
          </Link>
          <TextLink to={HERO.secondary.to}>{HERO.secondary.label}</TextLink>
        </div>
      </Container>

      <Container width="narrow" className="mt-14 pb-20 md:mt-16 md:pb-28">
        <WindowFrame className="hero-tilt">
          <ProductPreview />
        </WindowFrame>
      </Container>
    </section>
  );
}
