import { Link } from "@tanstack/react-router";
import { buttonStyles } from "@/components";
import { ProductPreview } from "../components";
import { HERO, PRIMARY_CTA } from "../content";
import heroLandscape from "@/assets/landscape.webp";
import { Container, TextLink, WindowFrame } from "../ui";
import "./hero.css";

export function Hero() {
  return (
    // `isolate` keeps the negative z-index layers inside the hero, above the page background.
    <section aria-labelledby="hero-heading" className="relative isolate -mt-16 overflow-hidden">
      <img
        src={heroLandscape}
        alt=""
        aria-hidden
        fetchPriority="high"
        decoding="async"
        className="pointer-events-none absolute inset-0 -z-20 size-full object-cover object-bottom"
      />
      {/* Readability overlay: softens the sky behind the headline, clear toward the hills. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-linear-to-b from-white/30 via-transparent via-40% to-transparent"
      />
      {/* Fade the hills into the white section below instead of a hard edge. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-white to-transparent"
      />

      <Container className="pt-32 text-center md:pt-40">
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
