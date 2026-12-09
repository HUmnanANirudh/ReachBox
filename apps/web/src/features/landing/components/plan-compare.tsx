import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components";
import { PRICING } from "../content";

/** "Compare all plans" disclosure: native <details>, so it needs no JS. */
export function PlanCompare() {
  const { compare, tiers } = PRICING;
  return (
    <details className="group mt-10">
      <summary className="mx-auto flex w-fit cursor-pointer list-none items-center gap-1 rounded-md [&::-webkit-details-marker]:hidden text-sm font-medium text-zinc-700 hover:text-zinc-950">
        {compare.label}
        <Icon
          icon={ArrowDown01Icon}
          size={15}
          className="transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="mx-auto mt-6 max-w-5xl overflow-x-auto">
        <table className="w-full min-w-130 text-left text-sm">
          <thead>
            <tr className="border-b border-zinc-200">
              <th className="py-3 pr-4 font-medium text-zinc-500">
                <span className="sr-only">Feature</span>
              </th>
              {tiers.map((t) => (
                <th key={t.name} className="px-4 py-3 text-center font-semibold text-zinc-900">
                  {t.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {compare.rows.map((row) => (
              <tr key={row.feature} className="border-b border-zinc-100">
                <th scope="row" className="py-3 pr-4 font-normal text-zinc-700">
                  {row.feature}
                </th>
                {row.values.map((v, i) => (
                  <td key={i} className="px-4 py-3 text-center text-zinc-700 tabular-nums">
                    {v === true ? (
                      <Icon icon={Tick02Icon} size={16} className="mx-auto text-accent-600" />
                    ) : v === false ? (
                      <span className="text-zinc-400">
                        <span aria-hidden>–</span>
                        <span className="sr-only">Not included</span>
                      </span>
                    ) : (
                      v
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
