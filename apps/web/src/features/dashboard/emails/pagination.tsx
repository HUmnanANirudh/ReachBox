import { ArrowDown01Icon, ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { PAGE_SIZES } from "@reachbox/shared";
import { Icon } from "@/components";

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const stepButton =
  "grid size-8 place-items-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 disabled:pointer-events-none disabled:text-zinc-300";

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav
      aria-label="Pagination"
      className="flex w-full items-center gap-4 text-[13px] text-zinc-600"
    >
      <label className="flex items-center gap-2">
        <span className="hidden sm:inline">Rows per page</span>
        <span className="relative">
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            aria-label="Rows per page"
            className="h-7 appearance-none rounded-md bg-white pr-7 pl-2.5 text-[13px] text-zinc-900 tabular-nums ring-1 ring-zinc-200 ring-inset hover:ring-zinc-300 focus:ring-2 focus:ring-accent-500 focus:outline-none"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <Icon
            icon={ArrowDown01Icon}
            size={12}
            className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-zinc-500"
          />
        </span>
      </label>

      <p className="ml-auto tabular-nums" aria-live="polite">
        <span className="text-zinc-900">
          {from}–{to}
        </span>{" "}
        of {total.toLocaleString()}
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={stepButton}
        >
          <Icon icon={ArrowLeft01Icon} />
        </button>
        <span className="min-w-14 text-center tabular-nums">
          {page} / {pages}
        </span>
        <button
          type="button"
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => onPageChange(page + 1)}
          className={stepButton}
        >
          <Icon icon={ArrowRight01Icon} />
        </button>
      </div>
    </nav>
  );
}
