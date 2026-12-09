import { Cancel01Icon, File01Icon, Image01Icon, Pdf01Icon } from "@hugeicons/core-free-icons";
import type { Attachment } from "@reachbox/shared";
import { Icon } from "@/components";
import { formatBytes } from "@/lib";

interface AttachmentCardProps {
  attachment: Attachment;
  /** Object URL for image thumbnails (compose only; files aren't stored in the prototype). */
  previewUrl?: string;
  onRemove?: () => void;
}

function iconFor(contentType: string) {
  if (contentType === "application/pdf") return Pdf01Icon;
  if (contentType.startsWith("image/")) return Image01Icon;
  return File01Icon;
}

export function AttachmentCard({ attachment, previewUrl, onRemove }: AttachmentCardProps) {
  return (
    <div className="group relative w-52 overflow-hidden rounded-lg bg-white ring-1 ring-zinc-200">
      {previewUrl ? (
        <img src={previewUrl} alt="" className="h-28 w-full bg-zinc-100 object-cover" />
      ) : (
        <div className="grid h-28 place-items-center bg-zinc-50 text-zinc-400">
          <Icon icon={iconFor(attachment.contentType)} size={28} strokeWidth={1.5} />
        </div>
      )}
      <div className="flex items-center gap-2 border-t border-zinc-200 px-3 py-2">
        <Icon icon={iconFor(attachment.contentType)} size={14} className="shrink-0 text-zinc-500" />
        <span className="min-w-0 flex-1 truncate text-[13px] text-zinc-800" title={attachment.name}>
          {attachment.name}
        </span>
        <span className="shrink-0 text-xs text-zinc-500 tabular-nums">
          {formatBytes(attachment.size)}
        </span>
      </div>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${attachment.name}`}
          className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-md bg-white/90 text-zinc-600 shadow-sm ring-1 ring-zinc-200 transition-opacity hover:text-zinc-900 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        >
          <Icon icon={Cancel01Icon} size={13} />
        </button>
      )}
    </div>
  );
}
