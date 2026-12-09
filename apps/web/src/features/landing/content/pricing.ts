export type Billing = "monthly" | "yearly";

/*
 * Prices are a proposal, not a published price list. Confirm before launch.
 * Yearly = 10 × monthly (two months free).
 */
export const PRICING = {
  title: "Free to self-host. Simple when we host it.",
  yearlyNote: "2 months free",
  tiers: [
    {
      name: "Self-hosted",
      monthly: 0,
      blurb: "The open-source app on your own servers.",
      features: ["Unlimited campaigns", "Your own SMTP, Postgres and Redis", "Docker setup"],
      cta: "Get the code",
      /** Placeholder target until there's a public repo URL. */
      href: "#faq",
      highlight: false,
    },
    {
      name: "Starter",
      monthly: 19,
      blurb: "Hosted for you, for one sender.",
      features: ["1 sending mailbox", "Up to 5,000 emails a month", "Email support"],
      cta: "Start free",
      href: "/signup",
      highlight: true,
    },
    {
      name: "Team",
      monthly: 49,
      blurb: "For outbound teams running several senders.",
      features: ["Up to 10 mailboxes", "Up to 50,000 emails a month", "Slack alerts"],
      cta: "Start free",
      href: "/signup",
      highlight: false,
    },
  ],
  compare: {
    label: "Compare all plans",
    rows: [
      { feature: "Sending mailboxes", values: ["Unlimited", "1", "10"] },
      { feature: "Emails per month", values: ["Unlimited", "5,000", "50,000"] },
      { feature: "Hourly limits and pacing", values: [true, true, true] },
      { feature: "Restart-safe scheduling", values: [true, true, true] },
      { feature: "Hosting and backups", values: [false, true, true] },
      { feature: "Slack alerts", values: [false, false, true] },
    ],
  },
} as const;
