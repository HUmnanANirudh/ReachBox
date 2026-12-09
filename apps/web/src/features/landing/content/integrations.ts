import { siDocker, siGmail, siGoogle, siNeon, siRedis } from "simple-icons";

export const INTEGRATIONS = {
  title: "Fits the stack you already run.",
  lead: "Sign in with Google, send through any SMTP server, and keep your data in your own Postgres and Redis.",
  logos: [
    { icon: siGoogle, label: "Google sign-in" },
    { icon: siGmail, label: "Any SMTP mailbox" },
    { icon: siNeon, label: "Postgres on Neon" },
    { icon: siRedis, label: "Redis" },
    { icon: siDocker, label: "Docker" },
  ],
  /** Slack has no entry in simple-icons (removed at Slack's request); drawn with Hugeicons. */
  slack: { label: "Slack alerts", note: "On the roadmap" },
} as const;
