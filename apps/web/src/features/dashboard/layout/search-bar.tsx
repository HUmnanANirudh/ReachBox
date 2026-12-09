import { Cancel01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Icon, Kbd, Spinner } from "@/components";
import { useDebouncedValue } from "@/hooks";

const DEBOUNCE_MS = 300;

/**
 * Typing updates local state immediately; the URL (?q=) and therefore the query
 * only change once typing pauses for DEBOUNCE_MS.
 */
export function SearchBar() {
  const { q } = useSearch({ strict: false });
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(q ?? "");
  const debounced = useDebouncedValue(value, DEBOUNCE_MS);
  const pending = value !== debounced;

  useEffect(() => {
    const next = debounced.trim() || undefined;
    if (next === q) return;
    void navigate({ to: ".", search: { q: next }, replace: true });
  }, [debounced, q, navigate]);

  // "/" focuses search from anywhere outside a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key !== "/" || target.closest("input, textarea, [contenteditable]")) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="relative w-full max-w-md">
      <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-zinc-400">
        {pending ? <Spinner size={15} /> : <Icon icon={Search01Icon} size={15} />}
      </span>
      <input
        ref={inputRef}
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setValue("");
            e.currentTarget.blur();
          }
        }}
        placeholder="Search by recipient or subject"
        aria-label="Search emails"
        className="h-8 w-full rounded-md bg-zinc-100/80 pr-9 pl-8 text-sm text-zinc-900 transition-[background-color,box-shadow] placeholder:text-zinc-500 hover:bg-zinc-100 focus:bg-white focus:ring-2 focus:ring-accent-500 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      <span className="absolute top-1/2 right-2 -translate-y-1/2">
        {value ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setValue("");
              inputRef.current?.focus();
            }}
            className="grid size-5 place-items-center rounded text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700"
          >
            <Icon icon={Cancel01Icon} size={13} />
          </button>
        ) : (
          <Kbd>/</Kbd>
        )}
      </span>
    </div>
  );
}
