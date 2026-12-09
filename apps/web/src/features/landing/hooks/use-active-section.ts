import { useEffect, useState } from "react";

/** Id of the section currently just below the nav, for highlighting its link. */
export function useActiveSection<Id extends string>(ids: readonly Id[]): Id | null {
  const [active, setActive] = useState<Id | null>(null);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el) => el !== null);
    if (!els.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id as Id);
      },
      // A thin band under the nav: whichever section crosses it is current.
      { rootMargin: "-96px 0px -70% 0px" },
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ids]);
  return active;
}
