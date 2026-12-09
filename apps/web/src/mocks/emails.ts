import type { Attachment, Email } from "@reachbox/shared";
import { mockSenders } from "./user";

// Fictional prospects and copy. All sample data.
const people = [
  ["maya.chen", "northwind.io"],
  ["d.okafor", "lumenstack.com"],
  ["priya", "fieldnote.app"],
  ["jonas.weber", "kettle.so"],
  ["sara.lindqvist", "harborline.co"],
  ["tom", "brightpath.dev"],
  ["elena.rossi", "atelier.studio"],
  ["k.tanaka", "orbitlabs.jp"],
  ["leo.martins", "cobalt.money"],
  ["amara", "greenfield.org"],
  ["nikhil.rao", "tessellate.ai"],
  ["grace.kim", "papertrail.co"],
  ["owen.price", "quarry.build"],
  ["fatima.z", "meridian.health"],
  ["ben.carter", "slate.design"],
  ["ines.duarte", "lattice.hr"],
] as const;

const paragraphs = (...lines: string[]) => lines.map((l) => `<p>${l}</p>`).join("");

const overview: Attachment = {
  name: "reachbox-overview.pdf",
  size: 1_240_000,
  contentType: "application/pdf",
};

const campaigns: { subject: string; body: string; attachments: Attachment[] }[] = [
  {
    subject: "Quick question about your outbound process",
    body: paragraphs(
      "Hi there,",
      "I noticed your team has been growing its sales org this quarter and wanted to ask how you currently handle follow-ups once a campaign is out.",
      "Most teams we talk to schedule in bulk and then lose track of what actually went out, and when. If that sounds familiar, I'd love to compare notes.",
      "Best,<br>Alex",
    ),
    attachments: [],
  },
  {
    subject: "Following up on last week",
    body: paragraphs(
      "Hi again,",
      "Just bumping this to the top of your inbox. Happy to share how teams like yours schedule campaigns without hitting provider limits.",
      "I've attached a short overview in case it's useful.",
      "Alex",
    ),
    attachments: [overview],
  },
  {
    subject: "15 minutes next Tuesday?",
    body: paragraphs(
      "Hi,",
      "Would you be open to a short call next week? I can walk you through how scheduling and per-sender limits work in practice.",
      "Tuesday or Wednesday afternoon both work on my side.",
      "Thanks,<br>Alex",
    ),
    attachments: [],
  },
];

const MIN = 60_000;

function build(): Email[] {
  const now = Date.now();
  const emails: Email[] = [];

  // Scheduled: a queue starting a few minutes from now, a couple of minutes apart.
  people.slice(0, 12).forEach(([user, domain], i) => {
    const campaign = campaigns[i % 2]!;
    const at = new Date(now + (i === 0 ? -1 : 4 + i * 3) * MIN + (i > 8 ? 20 * 60 * MIN : 0));
    emails.push({
      id: `s-${i + 1}`,
      sender: mockSenders[0]!,
      recipient: `${user}@${domain}`,
      subject: campaign.subject,
      body: campaign.body,
      attachments: campaign.attachments,
      status: i === 0 ? "sending" : "scheduled",
      starred: i === 3 || i === 7,
      scheduledAt: at.toISOString(),
      sentAt: null,
    });
  });

  // Sent: earlier today and yesterday, two failures.
  people.forEach(([user, domain], i) => {
    const campaign = campaigns[(i + 1) % 3]!;
    const at = new Date(now - (35 + i * 47) * MIN);
    const failed = i === 4 || i === 11;
    emails.push({
      id: `p-${i + 1}`,
      sender: mockSenders[i % 2]!,
      recipient: `${user}@${domain}`,
      subject: campaign.subject,
      body: campaign.body,
      attachments: campaign.attachments,
      status: failed ? "failed" : "sent",
      starred: i === 1 || i === 6 || i === 9,
      scheduledAt: at.toISOString(),
      sentAt: failed ? null : new Date(at.getTime() + 2_000).toISOString(),
    });
  });

  return emails;
}

/** In-memory store standing in for the database during the prototype. */
export const mockEmailStore: Email[] = build();
