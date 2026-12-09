const ALLOWED_TAGS = new Set([
  "P",
  "BR",
  "DIV",
  "SPAN",
  "B",
  "STRONG",
  "I",
  "EM",
  "U",
  "S",
  "STRIKE",
  "UL",
  "OL",
  "LI",
  "BLOCKQUOTE",
  "H1",
  "H2",
  "H3",
  "A",
  "FONT",
]);
const SAFE_HREF = /^(https?:|mailto:)/i;
const SAFE_ALIGN = /^text-align:\s*(left|right|center|justify);?$/i;

/**
 * Email bodies are HTML written in the compose editor. Before rendering one,
 * keep only formatting tags, links to http(s)/mailto, and text alignment.
 */
export function sanitizeHtml(html: string): string {
  const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
  const root = doc.body.firstElementChild!;

  for (const el of root.querySelectorAll("*")) {
    if (!ALLOWED_TAGS.has(el.tagName)) {
      // Drop scripts/styles entirely; unwrap anything else so its text survives.
      if (["SCRIPT", "STYLE", "IFRAME", "OBJECT", "TEMPLATE"].includes(el.tagName)) el.remove();
      else el.replaceWith(...el.childNodes);
      continue;
    }
    for (const attr of Array.from(el.attributes)) {
      const keep =
        (attr.name === "href" && SAFE_HREF.test(attr.value.trim())) ||
        (attr.name === "style" && SAFE_ALIGN.test(attr.value.trim())) ||
        (attr.name === "size" && el.tagName === "FONT");
      if (!keep) el.removeAttribute(attr.name);
    }
    if (el.tagName === "A") {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
    }
  }
  return root.innerHTML;
}

/** Single-line plain text, for previews in tables. */
export function htmlToText(html: string): string {
  const doc = new DOMParser().parseFromString(
    html.replace(/<\/(p|div|li|h\d)>|<br\s*\/?>/gi, " "),
    "text/html",
  );
  return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${Number((bytes / (1024 * 1024)).toFixed(1))} MB`;
}
