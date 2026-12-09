import type { EmailStatus } from "@reachbox/shared";
import { cn } from "@/lib";

const styles: Record<EmailStatus, { label: string; dot: string; text: string }> = {
  scheduled: { label: "Scheduled", dot: "bg-accent-500", text: "text-zinc-700" },
  sending: { label: "Sending", dot: "bg-amber-500 animate-pulse", text: "text-zinc-700" },
  sent: { label: "Sent", dot: "bg-emerald-500", text: "text-zinc-700" },
  failed: { label: "Failed", dot: "bg-red-500", text: "text-red-700" },
};

export function StatusBadge({ status }: { status: EmailStatus }) {
  const s = styles[status];
  return (
    <span className={cn("inline-flex items-center gap-2 text-[13px]", s.text)}>
      <span className={cn("size-1.5 rounded-full", s.dot)} aria-hidden />
      {s.label}
    </span>
  );
}
