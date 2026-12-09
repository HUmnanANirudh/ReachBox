const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;

/** Pulls unique email addresses out of CSV or plain-text content. */
export function parseLeads(text: string): string[] {
  const seen = new Set<string>();
  for (const match of text.matchAll(EMAIL)) seen.add(match[0].toLowerCase());
  return [...seen];
}
