import { Loading03Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib";
import { Icon } from "./icon";

export function Spinner({ className, size = 16 }: { className?: string; size?: number }) {
  return <Icon icon={Loading03Icon} size={size} className={cn("animate-spin", className)} />;
}
