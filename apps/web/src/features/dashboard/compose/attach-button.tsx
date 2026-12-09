import { Attachment01Icon } from "@hugeicons/core-free-icons";
import { useRef } from "react";
import { Icon } from "@/components";
import { pluralize } from "@/lib";

/** Paperclip with a count badge; opens the file picker. */
export function AttachButton({
  count,
  onPick,
}: {
  count: number;
  onPick: (files: FileList | null) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => input.current?.click()}
        aria-label={count ? `Attach files (${pluralize(count, "file")} attached)` : "Attach files"}
        title="Attach files"
        className="relative grid size-8 place-items-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
      >
        <Icon icon={Attachment01Icon} size={18} />
        {count > 0 && (
          <span className="absolute right-0.5 bottom-0.5 grid min-w-3.5 place-items-center rounded-full bg-accent-600 px-0.5 text-[10px] leading-3.5 font-semibold text-white tabular-nums">
            {count}
          </span>
        )}
      </button>
      <input
        ref={input}
        type="file"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          onPick(e.target.files);
          e.target.value = "";
        }}
      />
    </>
  );
}
