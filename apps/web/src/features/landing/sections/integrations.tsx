import { SlackIcon } from "@hugeicons/core-free-icons";
import type { ReactNode } from "react";
import { Icon, Logo } from "@/components";
import { cn } from "@/lib";
import { INTEGRATIONS } from "../content";
import { useInView } from "../hooks";
import { BrandMark, Container, PageSection, SectionHeading } from "../ui";
import "./integrations.css";

// Node positions in a 100×100 box; the hub is at the center.
const SLOTS = [
  { x: 12, y: 18 },
  { x: 12, y: 50 },
  { x: 12, y: 82 },
  { x: 88, y: 18 },
  { x: 88, y: 50 },
  { x: 88, y: 82 },
] as const;

const curve = ({ x, y }: { x: number; y: number }) =>
  `M${x} ${y} C ${(x + 50) / 2} ${y}, ${(x + 50) / 2} 50, 50 50`;

export function Integrations() {
  const [ref, inView] = useInView<HTMLDivElement>();
  const nodes: { key: string; label: string; note?: string; mark: ReactNode }[] = [
    ...INTEGRATIONS.logos.map((l) => ({
      key: l.icon.slug,
      label: l.label,
      mark: <BrandMark icon={l.icon} size={24} colored />,
    })),
    {
      key: "slack",
      label: INTEGRATIONS.slack.label,
      note: INTEGRATIONS.slack.note,
      mark: <Icon icon={SlackIcon} size={24} className="text-zinc-500" />,
    },
  ];

  return (
    <PageSection labelledBy="integrations-heading" className="bg-zinc-50/70 py-24 md:py-32">
      <Container width="narrow">
        <SectionHeading
          id="integrations-heading"
          title={INTEGRATIONS.title}
          lead={INTEGRATIONS.lead}
          align="center"
        />

        <div
          ref={ref}
          data-paused={!inView}
          className="beams relative mx-auto mt-14 aspect-[16/9] max-w-3xl sm:aspect-[2/1]"
        >
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            {SLOTS.map((slot, i) => (
              <g key={i}>
                <path
                  d={curve(slot)}
                  fill="none"
                  stroke="var(--color-zinc-200)"
                  strokeWidth={1.5}
                  vectorEffect="non-scaling-stroke"
                />
                {nodes[i]?.note ? null : (
                  <path
                    d={curve(slot)}
                    pathLength={100}
                    fill="none"
                    stroke="var(--color-accent-500)"
                    strokeWidth={2}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="beam"
                    style={{ animationDelay: `${i * 0.45}s` }}
                  />
                )}
              </g>
            ))}
          </svg>

          {/* Hub */}
          <div className="absolute top-1/2 left-1/2 -translate-1/2">
            <span className="grid size-16 place-items-center rounded-2xl bg-white shadow-[0_8px_30px_-10px_rgb(91_91_214/0.45)] ring-1 ring-zinc-200 sm:size-20">
              <Logo size={36} withWordmark={false} />
            </span>
          </div>

          {nodes.map((node, i) => (
            <Node key={node.key} slot={SLOTS[i]!} label={node.label} note={node.note}>
              {node.mark}
            </Node>
          ))}
        </div>

        {/* Phones: labels below instead of under each node. */}
        <ul className="mt-8 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-[13px] text-zinc-600 sm:hidden">
          {nodes.map((n) => (
            <li key={n.key}>
              {n.label}
              {n.note && <span className="text-zinc-400"> ({n.note.toLowerCase()})</span>}
            </li>
          ))}
        </ul>
      </Container>
    </PageSection>
  );
}

function Node({
  slot,
  label,
  note,
  children,
}: {
  slot: { x: number; y: number };
  label: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <div
      className="absolute flex -translate-1/2 flex-col items-center"
      style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
    >
      <span
        className={cn(
          "grid size-11 place-items-center rounded-xl bg-white sm:size-14",
          note
            ? "opacity-80 outline-1 -outline-offset-1 outline-zinc-300 outline-dashed"
            : "shadow-sm ring-1 ring-zinc-200",
        )}
        title={note ? `${label} (${note})` : label}
      >
        {children}
      </span>
      <span className="mt-2 hidden text-center text-xs whitespace-nowrap text-zinc-600 sm:block">
        {label}
        {note && <span className="block text-[11px] text-zinc-400">{note}</span>}
      </span>
    </div>
  );
}
