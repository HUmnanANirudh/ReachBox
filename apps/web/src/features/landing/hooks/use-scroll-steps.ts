import { useEffect, useRef, useState } from "react";

/**
 * Maps how far the page has scrolled through an element (top reaching the viewport
 * top → bottom reaching the viewport bottom) to an integer step, 0..steps.
 * Re-renders only when the step changes. Use on a tall wrapper around sticky content.
 */
export function useScrollSteps<T extends HTMLElement>(steps: number) {
  const ref = useRef<T>(null);
  const [step, setStep] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const range = rect.height - innerHeight;
      const progress = range > 0 ? Math.min(Math.max(-rect.top / range, 0), 1) : 1;
      setStep(Math.min(Math.floor(progress * (steps + 1)), steps));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => {
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    };
  }, [steps]);
  return [ref, step] as const;
}
