import { CheckmarkCircle02Icon } from "@hugeicons/core-free-icons";
import { Link } from "@tanstack/react-router";
import landscape from "@/assets/landscape.webp";
import { Icon, Logo } from "@/components";
import { SHOWCASE } from "../content";

/** Left half of the auth page: the landing hero's landscape with the pitch over it. */
export function AuthShowcase() {
  return (
    <aside className="relative isolate flex flex-1 flex-col overflow-hidden rounded-3xl p-10">
      <img
        src={landscape}
        alt=""
        aria-hidden
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 -z-20 size-full object-cover object-bottom"
      />
      {/* Readability: soft white over the sky where the text sits. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-b from-white/50 via-white/10 via-50% to-transparent"
      />

      <Link to="/" aria-label="ReachBox home" className="w-fit rounded-md">
        <Logo size={28} />
      </Link>

      <div className="mt-[14vh] max-w-md">
        <h2 className="text-4xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance text-zinc-950">
          {SHOWCASE.title}
        </h2>
        <ul className="mt-6 space-y-2.5">
          {SHOWCASE.points.map((point) => (
            <li key={point} className="flex items-center gap-2.5 text-[15px] text-zinc-700">
              <Icon icon={CheckmarkCircle02Icon} size={18} className="shrink-0 text-accent-600" />
              {point}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
