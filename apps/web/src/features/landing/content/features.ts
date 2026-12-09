export const FEATURES = {
  title: "Everything a campaign needs. Nothing it doesn't.",
  tiles: {
    schedule: {
      title: "Every email at its exact time.",
      body: "Each email is its own delayed job, timed to the second. No cron job polling a table.",
    },
    limits: {
      title: "Hourly limits per sender.",
      body: "Over the limit? The rest move into the next hour instead of failing.",
    },
    restarts: {
      title: "Survives restarts.",
      body: "Jobs live in Redis, emails in Postgres. A deploy or crash loses nothing.",
    },
    once: {
      title: "Sent once. Never twice.",
      body: "The email's id is the job id, so a retry can't create a second send.",
    },
    leads: {
      title: "Any lead file.",
      body: "CSV or plain text. Addresses are found, cleaned and de-duplicated.",
    },
    find: {
      title: "Find anything fast.",
      body: "Search, star and filter by status across scheduled and sent.",
    },
  },
} as const;
