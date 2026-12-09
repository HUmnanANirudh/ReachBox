import { StarIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components";
import { useToggleStar } from "@/hooks";
import { cn } from "@/lib";

export function StarButton({ id, starred }: { id: string; starred: boolean }) {
  const toggle = useToggleStar();
  return (
    <button
      type="button"
      aria-pressed={starred}
      aria-label={starred ? "Unstar" : "Star"}
      onClick={() => toggle.mutate({ id, starred: !starred })}
      className={cn(
        "grid size-7 place-items-center rounded-md transition-[color,transform] duration-150 hover:bg-zinc-100 active:scale-90",
        starred ? "text-amber-400 hover:text-amber-500" : "text-zinc-400 hover:text-zinc-600",
      )}
    >
      <Icon icon={StarIcon} size={16} fill={starred ? "currentColor" : "none"} />
    </button>
  );
}
