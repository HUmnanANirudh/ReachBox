import { Cancel01Icon, Csv01Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { Icon } from "@/components";
import { cn, pluralize } from "@/lib";
import { parseLeads } from "./parse-leads";

export interface UploadedList {
  fileName: string;
  emails: string[];
}

interface RecipientFieldProps {
  id: string;
  typed: string[];
  list: UploadedList | null;
  invalid?: boolean;
  describedBy?: string;
  onTypedChange: (emails: string[]) => void;
  onListChange: (list: UploadedList | null) => void;
  onError: (message: string | null) => void;
}

/**
 * "To" row: type addresses (Enter, comma, space or paste turns them into chips)
 * or upload a CSV/text lead list. Dropping a file anywhere on the row works too.
 */
export function RecipientField({
  id,
  typed,
  list,
  invalid,
  describedBy,
  onTypedChange,
  onListChange,
  onError,
}: RecipientFieldProps) {
  const [draft, setDraft] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function commit(text: string) {
    const found = parseLeads(text);
    if (found.length) onTypedChange([...new Set([...typed, ...found])]);
    // Anything parseLeads rejects (e.g. "a@b") stays in the box with an error.
    const bad = text.split(/[\s,;]+/).filter((t) => t && !parseLeads(t).length);
    onError(
      bad.length
        ? `“${bad.join(", ")}” ${bad.length === 1 ? "isn't a valid email address" : "aren't valid email addresses"}`
        : null,
    );
    setDraft(bad.join(" "));
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (["Enter", ",", ";", " ", "Tab"].includes(e.key) && draft.trim()) {
      if (e.key !== "Tab") e.preventDefault();
      commit(draft);
    } else if (e.key === "Backspace" && !draft && typed.length) {
      onTypedChange(typed.slice(0, -1));
    }
  }

  async function readFile(file: File | undefined) {
    if (!file) return;
    try {
      const emails = parseLeads(await file.text());
      if (!emails.length) {
        onError(`No email addresses found in ${file.name}`);
        return;
      }
      onError(null);
      onListChange({ fileName: file.name, emails });
    } catch {
      onError("That file couldn't be read. Try a .csv or .txt file.");
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    void readFile(e.dataTransfer.files[0]);
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "-mx-2 flex min-h-10 flex-1 items-start gap-2 rounded-md px-2 transition-colors",
        dragging && "bg-accent-50 ring-1 ring-accent-300 ring-inset",
      )}
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 py-1.5">
        {list && (
          <Chip
            icon={Csv01Icon}
            label={`${list.fileName} · ${pluralize(list.emails.length, "address", "addresses")}`}
            onRemove={() => onListChange(null)}
            removeLabel={`Remove ${list.fileName}`}
          />
        )}
        {typed.map((email) => (
          <Chip
            key={email}
            label={email}
            removeLabel={`Remove ${email}`}
            onRemove={() => onTypedChange(typed.filter((t) => t !== email))}
          />
        ))}
        <input
          id={id}
          type="text"
          inputMode="email"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKeyDown}
          onBlur={() => draft.trim() && commit(draft)}
          onPaste={(e) => {
            const text = e.clipboardData.getData("text");
            if (parseLeads(text).length > 1) {
              e.preventDefault();
              commit(text);
            }
          }}
          placeholder={typed.length || list ? "" : "recipient@example.com"}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          autoComplete="off"
          className="h-7 min-w-40 flex-1 bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500 focus:outline-none"
        />
      </div>

      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        className="mt-1.5 inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium text-accent-600 transition-colors hover:bg-accent-50 hover:text-accent-700"
      >
        <Icon icon={Upload04Icon} size={15} />
        {list ? "Replace list" : "Upload list"}
      </button>
      <input
        ref={fileInput}
        type="file"
        accept=".csv,.txt,text/csv,text/plain"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          void readFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function Chip({
  label,
  icon,
  removeLabel,
  onRemove,
}: {
  label: string;
  icon?: Parameters<typeof Icon>[0]["icon"];
  removeLabel: string;
  onRemove: () => void;
}) {
  return (
    <span className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-md bg-zinc-100 pr-1 pl-2 text-[13px] text-zinc-800">
      {icon && <Icon icon={icon} size={14} className="shrink-0 text-accent-600" />}
      <span className="truncate tabular-nums">{label}</span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={removeLabel}
        className="grid size-5 shrink-0 place-items-center rounded text-zinc-500 hover:bg-zinc-200 hover:text-zinc-800"
      >
        <Icon icon={Cancel01Icon} size={12} />
      </button>
    </span>
  );
}
