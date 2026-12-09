export const FAQ = {
  title: "Questions, answered by the team.",
  from: "The ReachBox team",
  intro: "Hi! Here are the questions people ask us most.",
  items: [
    {
      q: "If the server restarts, will my emails go out twice?",
      a: "No. Every email's queue job is named after the email itself, so it can only ever be queued once. After a restart the scheduler picks up where it left off.",
    },
    {
      q: "What happens when I hit the hourly limit?",
      a: "Nothing fails. Emails over the limit for a sender move into the next hour, in order, and go out as soon as there's room.",
    },
    {
      q: "Can I change an email after scheduling it?",
      a: "Yes, until it starts sending. You can edit the subject, body, send time and attachments from the Scheduled list.",
    },
    {
      q: "What lead files can I upload?",
      a: "CSV or plain text. ReachBox finds every email address in the file, lowercases it and removes duplicates, then shows you the count.",
    },
    {
      q: "Which mailbox do emails come from?",
      a: "The one you pick when composing. ReachBox sends through standard SMTP, so any provider that offers SMTP works.",
    },
    {
      q: "Can I host it myself?",
      a: "Yes. ReachBox is open source and runs with Docker against your own Postgres and Redis.",
    },
  ],
  outro: "Still have a question? Email the team, or start free and see it for yourself.",
  /** Placeholder address on the product's sample domain. Replace with a real inbox. */
  contact: { label: "Email the team", href: "mailto:hello@reachbox.dev" },
} as const;
