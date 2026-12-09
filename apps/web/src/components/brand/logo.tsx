import Avatar from "boring-avatars";
import { cn } from "@/lib";

/** Brand palette for generated marks: the accent ramp plus ink. */
export const BRAND_COLORS = ["#18181b", "#3e3ea6", "#5b5bd6", "#b1b1f3", "#e8e8fc"];

interface LogoProps {
  size?: number;
  withWordmark?: boolean;
  className?: string;
}

export function Logo({ size = 24, withWordmark = true, className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="overflow-hidden rounded-[7px] shadow-[0_1px_2px_rgb(0_0_0/0.15)]">
        <Avatar name="ReachBox" variant="bauhaus" size={size} colors={BRAND_COLORS} square />
      </span>
      {withWordmark && (
        <span className="text-[15px] font-semibold tracking-[-0.02em] text-zinc-900">ReachBox</span>
      )}
    </span>
  );
}
