import {
  ArrowDown01Icon,
  LeftToRightBlockQuoteIcon,
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  Redo02Icon,
  TextAlignCenterIcon,
  TextAlignLeftIcon,
  TextAlignRightIcon,
  TextBoldIcon,
  TextFontIcon,
  TextIndentLessIcon,
  TextIndentMoreIcon,
  TextItalicIcon,
  TextStrikethroughIcon,
  TextUnderlineIcon,
  Undo02Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Icon } from "@/components";
import { cn } from "@/lib";

interface RichEditorProps {
  id: string;
  placeholder: string;
  invalid?: boolean;
  describedBy?: string;
  onChange: (html: string) => void;
}

/** Commands whose on/off state is reflected in the toolbar. */
const STATEFUL = [
  "bold",
  "italic",
  "underline",
  "strikeThrough",
  "insertOrderedList",
  "insertUnorderedList",
  "justifyLeft",
  "justifyCenter",
  "justifyRight",
] as const;
type Stateful = (typeof STATEFUL)[number];

/*
 * contentEditable + execCommand: deprecated on paper but implemented everywhere,
 * and enough for a prototype. A production editor would use Tiptap/Lexical.
 */
function exec(command: string, value?: string) {
  document.execCommand(command, false, value);
}

export function RichEditor({ id, placeholder, invalid, describedBy, onChange }: RichEditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [empty, setEmpty] = useState(true);
  const [active, setActive] = useState<Partial<Record<Stateful, boolean>>>({});
  const [inQuote, setInQuote] = useState(false);

  useEffect(() => {
    const update = () => {
      const editor = ref.current;
      const node = document.getSelection()?.anchorNode;
      if (!editor || !node || !editor.contains(node)) return;
      setActive(Object.fromEntries(STATEFUL.map((c) => [c, document.queryCommandState(c)])));
      const el = node instanceof Element ? node : node.parentElement;
      setInQuote(!!el?.closest("blockquote"));
    };
    document.addEventListener("selectionchange", update);
    return () => document.removeEventListener("selectionchange", update);
  }, []);

  // Every line lives in a <p>; an empty editor gets one back so typing never lands in a bare text node.
  useEffect(() => {
    if (ref.current && !ref.current.innerHTML) ref.current.innerHTML = "<p><br></p>";
  }, []);

  function sync() {
    const editor = ref.current!;
    if (!editor.firstElementChild) {
      editor.innerHTML = "<p><br></p>";
      document.getSelection()?.collapse(editor.firstElementChild, 0);
    }
    const text = editor.textContent?.trim() ?? "";
    const hasList = !!editor.querySelector("li, blockquote");
    setEmpty(!text && !hasList);
    onChange(text || hasList ? editor.innerHTML : "");
  }

  function run(command: string, value?: string) {
    ref.current?.focus();
    exec(command, value);
    sync();
    document.dispatchEvent(new Event("selectionchange"));
  }

  const alignIcon = active.justifyCenter
    ? TextAlignCenterIcon
    : active.justifyRight
      ? TextAlignRightIcon
      : TextAlignLeftIcon;

  return (
    <div
      className={cn(
        "rounded-xl bg-zinc-50 ring-1 ring-inset ring-zinc-200/70 transition-shadow focus-within:ring-zinc-300",
        invalid && "ring-red-300 focus-within:ring-red-400",
      )}
    >
      <div
        role="toolbar"
        aria-label="Formatting"
        aria-controls={id}
        className="sticky top-0 z-10 m-2 flex flex-wrap items-center gap-0.5 rounded-xl sm:rounded-full bg-white px-2 py-1 shadow-[0_1px_2px_rgb(0_0_0/0.05)] ring-1 ring-zinc-200/80"
      >
        <Tool label="Undo" shortcut="Ctrl+Z" icon={Undo02Icon} onRun={() => run("undo")} />
        <Tool label="Redo" shortcut="Ctrl+Shift+Z" icon={Redo02Icon} onRun={() => run("redo")} />
        <Divider />
        <ToolMenu
          label="Text size"
          icon={TextFontIcon}
          items={[
            { label: "Small", onRun: () => run("fontSize", "2") },
            { label: "Normal", onRun: () => run("fontSize", "3") },
            { label: "Large", onRun: () => run("fontSize", "5") },
          ]}
        />
        <Divider />
        <Tool
          label="Bold"
          shortcut="Ctrl+B"
          icon={TextBoldIcon}
          pressed={active.bold}
          onRun={() => run("bold")}
        />
        <Tool
          label="Italic"
          shortcut="Ctrl+I"
          icon={TextItalicIcon}
          pressed={active.italic}
          onRun={() => run("italic")}
        />
        <Tool
          label="Underline"
          shortcut="Ctrl+U"
          icon={TextUnderlineIcon}
          pressed={active.underline}
          onRun={() => run("underline")}
        />
        <Divider />
        <ToolMenu
          label="Alignment"
          icon={alignIcon}
          items={[
            { label: "Left", icon: TextAlignLeftIcon, onRun: () => run("justifyLeft") },
            { label: "Center", icon: TextAlignCenterIcon, onRun: () => run("justifyCenter") },
            { label: "Right", icon: TextAlignRightIcon, onRun: () => run("justifyRight") },
          ]}
        />
        <Divider />
        <Tool
          label="Numbered list"
          icon={LeftToRightListNumberIcon}
          pressed={active.insertOrderedList}
          onRun={() => run("insertOrderedList")}
        />
        <Tool
          label="Bulleted list"
          icon={LeftToRightListBulletIcon}
          pressed={active.insertUnorderedList}
          onRun={() => run("insertUnorderedList")}
        />
        <Tool label="Indent" icon={TextIndentMoreIcon} onRun={() => run("indent")} />
        <Tool label="Outdent" icon={TextIndentLessIcon} onRun={() => run("outdent")} />
        <Divider />
        <Tool
          label="Quote"
          icon={LeftToRightBlockQuoteIcon}
          pressed={inQuote}
          onRun={() => run("formatBlock", inQuote ? "p" : "blockquote")}
        />
        <Tool
          label="Strikethrough"
          icon={TextStrikethroughIcon}
          pressed={active.strikeThrough}
          onRun={() => run("strikeThrough")}
        />
      </div>

      <div className="relative">
        {empty && (
          <span className="pointer-events-none absolute top-2 left-4 text-sm text-zinc-500">
            {placeholder}
          </span>
        )}
        <div
          ref={ref}
          id={id}
          role="textbox"
          aria-multiline
          aria-label="Email body"
          aria-invalid={invalid}
          aria-describedby={describedBy}
          contentEditable
          suppressContentEditableWarning
          onFocus={() => exec("defaultParagraphSeparator", "p")}
          onInput={sync}
          className="email-body min-h-80 px-4 pt-2 pb-6 focus:outline-none"
        />
      </div>
    </div>
  );
}

// Toolbar buttons keep the editor's selection: mousedown must not move focus.
const keepSelection = (e: MouseEvent) => e.preventDefault();

const toolStyles =
  "grid h-7 min-w-7 place-items-center rounded-md px-1 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 aria-pressed:bg-accent-50 aria-pressed:text-accent-700";

function Tool({
  label,
  shortcut,
  icon,
  pressed,
  onRun,
}: {
  label: string;
  shortcut?: string;
  icon: IconSvgElement;
  pressed?: boolean;
  onRun: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={shortcut ? `${label} (${shortcut})` : label}
      aria-pressed={pressed === undefined ? undefined : pressed}
      onMouseDown={keepSelection}
      onClick={onRun}
      className={toolStyles}
    >
      <Icon icon={icon} size={16} />
    </button>
  );
}

function ToolMenu({
  label,
  icon,
  items,
}: {
  label: string;
  icon: IconSvgElement;
  items: { label: string; icon?: IconSvgElement; onRun: () => void }[];
}) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: Event) => {
      if (!wrapper.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onMouseDown={keepSelection}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-7 items-center gap-0.5 rounded-md px-1 text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 aria-expanded:bg-zinc-100"
      >
        <Icon icon={icon} size={16} />
        <Icon icon={ArrowDown01Icon} size={11} className="text-zinc-400" />
      </button>
      {open && (
        <div
          role="menu"
          aria-label={label}
          className="absolute top-full left-0 z-20 mt-1.5 min-w-32 animate-fade-in rounded-lg bg-white p-1 shadow-lg ring-1 ring-zinc-200"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onMouseDown={keepSelection}
              onClick={() => {
                item.onRun();
                setOpen(false);
              }}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
            >
              {item.icon && <Icon icon={item.icon} size={15} className="text-zinc-500" />}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Divider() {
  return <span aria-hidden className="mx-1 h-4 w-px bg-zinc-200" />;
}
