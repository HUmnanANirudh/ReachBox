export const HOW_IT_WORKS = {
  title: "Four steps. Then it runs itself.",
  steps: [
    {
      id: "upload",
      title: "Upload your leads.",
      body: "Drop in a CSV or text file. Every address is picked up and de-duplicated, and you see the count before anything is scheduled.",
    },
    {
      id: "write",
      title: "Write it once.",
      body: "One subject, one body, with formatting and attachments. Send it from the mailbox you choose.",
    },
    {
      id: "pace",
      title: "Set the pace.",
      body: "Pick a start time, a delay between emails and an hourly limit. ReachBox shows when the last email will go out.",
    },
    {
      id: "send",
      title: "Watch it send.",
      body: "Each email goes out at its own time. Scheduled and sent lists update as it runs, with failures kept in plain sight.",
    },
  ],
} as const;

export type StepId = (typeof HOW_IT_WORKS.steps)[number]["id"];
