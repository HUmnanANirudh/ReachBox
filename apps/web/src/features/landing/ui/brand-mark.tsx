import type { SimpleIcon } from "simple-icons";
import { cn } from "@/lib";

/** A brand logo from simple-icons, monochrome (inherits text colour) or in brand colour. */
export function BrandMark({
  icon,
  size = 24,
  colored = false,
  className,
}: {
  icon: SimpleIcon;
  size?: number;
  colored?: boolean;
  className?: string;
}) {
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={colored ? `#${icon.hex}` : "currentColor"}
      className={cn("shrink-0", className)}
    >
      <title>{icon.title}</title>
      <path d={icon.path} />
    </svg>
  );
}
