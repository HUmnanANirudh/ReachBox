import { useEffect } from "react";

/** Smooth in-page anchor scrolling while the landing page is mounted, unless motion is reduced. */
export function useSmoothAnchorScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const html = document.documentElement;
    html.style.scrollBehavior = "smooth";
    return () => {
      html.style.scrollBehavior = "";
    };
  }, []);
}
