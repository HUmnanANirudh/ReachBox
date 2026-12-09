import { Tick02Icon } from "@hugeicons/core-free-icons";
import { buttonStyles, Icon } from "@/components";
import { cn } from "@/lib";

/** One pricing tier. `price` is already formatted for the chosen billing period. */
export function PriceCard({
  name,
  blurb,
  price,
  period,
  features,
  cta,
  href,
  highlight,
}: {
  name: string;
  blurb: string;
  price: string;
  period: string;
  features: readonly string[];
  cta: string;
  href: string;
  highlight: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-2xl bg-white p-6",
        highlight
          ? "shadow-[0_20px_50px_-24px_rgb(91_91_214/0.45)] ring-2 ring-accent-500"
          : "ring-1 ring-zinc-200/80",
      )}
    >
      <h3 className="text-[15px] font-semibold text-zinc-900">{name}</h3>
      <p className="mt-1 text-sm text-zinc-600">{blurb}</p>
      <p className="mt-6 flex items-baseline gap-1">
        <span className="text-4xl font-semibold tracking-[-0.03em] text-zinc-900 tabular-nums">
          {price}
        </span>
        <span className="text-sm text-zinc-500">{period}</span>
      </p>
      <ul className="mt-6 flex-1 space-y-2.5 text-sm text-zinc-700">
        {features.map((f) => (
          <li key={f} className="flex gap-2">
            <Icon icon={Tick02Icon} size={16} className="mt-0.5 shrink-0 text-accent-600" />
            {f}
          </li>
        ))}
      </ul>
      <a
        href={href}
        className={buttonStyles({
          variant: highlight ? "primary" : "secondary",
          size: "lg",
          className: "mt-8 w-full",
        })}
      >
        {cta}
      </a>
    </div>
  );
}
