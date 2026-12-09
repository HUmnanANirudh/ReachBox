import { Clock01Icon, PencilEdit02Icon, Search01Icon, SentIcon } from "@hugeicons/core-free-icons";
import { Icon, Logo } from "@/components";
import { mockEmailStore } from "@/mocks";
import { EmailTable } from "../dashboard/emails";

/** A static, scaled-down rendering of the real dashboard components. */
export function ProductPreview() {
  const rows = mockEmailStore
    .filter((e) => e.status === "scheduled" || e.status === "sending")
    .slice(0, 6);

  return (
    <div
      aria-hidden
      inert
      className="overflow-hidden rounded-xl bg-white text-left shadow-[0_24px_60px_-20px_rgb(24_24_27/0.25),0_0_0_1px_rgb(24_24_27/0.08)]"
    >
      <div className="flex">
        <div className="hidden w-48 shrink-0 flex-col gap-1 border-r border-zinc-200 bg-zinc-50/60 p-3 md:flex">
          <div className="mb-3 px-1">
            <Logo size={20} />
          </div>
          <div className="mb-2 flex h-7 items-center gap-2 rounded-md bg-zinc-900 px-2.5 text-[13px] font-medium text-white">
            <Icon icon={PencilEdit02Icon} size={14} /> Compose
          </div>
          <div className="flex h-7 items-center gap-2 rounded-md bg-zinc-200/70 px-2.5 text-[13px] font-medium text-zinc-900">
            <Icon icon={Clock01Icon} size={14} /> Scheduled
          </div>
          <div className="flex h-7 items-center gap-2 px-2.5 text-[13px] text-zinc-600">
            <Icon icon={SentIcon} size={14} className="text-zinc-500" /> Sent
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex h-11 items-center border-b border-zinc-200 px-4">
            <div className="flex h-7 w-64 items-center gap-2 rounded-md bg-zinc-100 px-2.5 text-[13px] text-zinc-500">
              <Icon icon={Search01Icon} size={14} /> Search by recipient or subject
            </div>
          </div>
          <div className="px-4 pt-4 pb-1 text-sm font-semibold text-zinc-900">Scheduled</div>
          <div className="px-1 pb-2">
            <EmailTable view="scheduled" emails={rows} readOnly />
          </div>
        </div>
      </div>
    </div>
  );
}
