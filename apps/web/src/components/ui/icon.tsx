import { HugeiconsIcon, type HugeiconsIconProps } from "@hugeicons/react";

/** Hugeicons with the app's default size and stroke. */
export function Icon({ size = 16, strokeWidth = 1.75, ...props }: HugeiconsIconProps) {
  return <HugeiconsIcon size={size} strokeWidth={strokeWidth} aria-hidden {...props} />;
}
