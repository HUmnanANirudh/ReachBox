import type { Email } from "@reachbox/shared";

// Fictional prospects for the hero's dashboard preview. All sample data.
const people = [
  "maya.chen@northwind.io",
  "d.okafor@lumenstack.com",
  "priya@fieldnote.app",
  "jonas.weber@kettle.so",
  "sara.lindqvist@harborline.co",
  "tom@brightpath.dev",
];
const subjects = ["Quick question about your outbound process", "Following up on last week"];
const MIN = 60_000;

/** A queue starting now, a few minutes apart; the first one is mid-send. */
export const PREVIEW_EMAILS: Email[] = people.map((recipient, i) => ({
  id: `preview-${i}`,
  sender: "alex@reachbox.dev",
  recipient,
  subject: subjects[i % 2]!,
  body: "",
  attachments: [],
  status: i === 0 ? "sending" : "scheduled",
  starred: i === 3,
  scheduledAt: new Date(Date.now() + (i === 0 ? -1 : 4 + i * 3) * MIN).toISOString(),
  sentAt: null,
}));
