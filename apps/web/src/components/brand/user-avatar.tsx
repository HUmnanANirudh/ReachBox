import Avatar from "boring-avatars";
import { BRAND_COLORS } from "./logo";

export function UserAvatar({ name, size = 28 }: { name: string; size?: number }) {
  return (
    <span className="inline-flex shrink-0 rounded-full ring-1 ring-black/5">
      <Avatar name={name} variant="beam" size={size} colors={BRAND_COLORS} />
    </span>
  );
}
