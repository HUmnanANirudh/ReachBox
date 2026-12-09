import { Cancel01Icon, Csv01Icon, FileUploadIcon } from "@hugeicons/core-free-icons";
import { useId, useState, type DragEvent } from "react";
import { Icon } from "@/components";
import { cn, pluralize } from "@/lib";
import { parseLeads } from "./parse-leads";

interface LeadUploadProps {
  leads: string[];
  fileName: string | null;
  error?: string;
  onChange: (leads: string[], fileName: string | null) => void;
}

export function LeadUpload({ leads, fileName, error, onChange }: LeadUploadProps) {
  const inputId = useId();
  const [dragging, setDragging] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);

  async function read(file: File | undefined) {
    if (!file) return;
    setReadError(null);
    try {
      const found = parseLeads(await file.text());
      if (found.length === 0) {
        setReadError(`No email addresses found in ${file.name}.`);
        onChange([], null);
        return;
      }
      onChange(found, file.name);
    } catch {
      setReadError("That file couldn't be read. Try a .csv or .txt file.");
    }
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    void read(e.dataTransfer.files[0]);
  }

  if (fileName) {
    return (
      <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 ring-1 ring-zinc-200">
        <span className="grid size-9 place-items-center rounded-md bg-accent-50 text-accent-600">
          <Icon icon={Csv01Icon} size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-zinc-900">{fileName}</p>
          <p className="text-[13px] text-zinc-500">
            <span className="font-medium text-zinc-700 tabular-nums">
              {pluralize(leads.length, "email address", "email addresses")}
            </span>{" "}
            detected
            {leads.length > 0 && ` · ${leads.slice(0, 2).join(", ")}${leads.length > 2 ? "…" : ""}`}
          </p>
        </div>
        <button
          type="button"
          aria-label="Remove file"
          onClick={() => onChange([], null)}
          className="grid size-7 place-items-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
        >
          <Icon icon={Cancel01Icon} size={15} />
        </button>
      </div>
    );
  }

  const message = readError ?? error;

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center rounded-lg border border-dashed px-6 py-7 text-center transition-colors",
          dragging
            ? "border-accent-500 bg-accent-50"
            : message
              ? "border-red-300 hover:bg-zinc-50"
              : "border-zinc-300 hover:border-zinc-400 hover:bg-zinc-50",
        )}
      >
        <Icon icon={FileUploadIcon} size={20} className="text-zinc-500" />
        <span className="mt-2 text-sm font-medium text-zinc-800">
          Drop a lead file or <span className="text-accent-600">browse</span>
        </span>
        <span className="mt-0.5 text-[13px] text-zinc-500">
          CSV or plain text. Every email address in the file is picked up.
        </span>
        <input
          id={inputId}
          type="file"
          accept=".csv,.txt,text/csv,text/plain"
          className="sr-only"
          onChange={(e) => {
            void read(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {message && <p className="mt-1.5 text-[13px] text-red-600">{message}</p>}
    </div>
  );
}
