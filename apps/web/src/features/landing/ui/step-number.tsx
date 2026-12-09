/**
 * Large plain step numeral ("01"). Fades out toward the bottom and clears from the
 * top down as it scrolls into view (see `.step-number` in how-it-works.css).
 */
export function StepNumber({ n }: { n: number }) {
  return (
    <span
      aria-hidden
      className="step-number block text-8xl leading-[0.85] font-semibold tracking-[-0.06em] text-zinc-900 tabular-nums md:text-9xl"
    >
      {String(n).padStart(2, "0")}
    </span>
  );
}
