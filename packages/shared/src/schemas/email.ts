import { z } from "zod";

export const emailStatusSchema = z.enum(["scheduled", "sending", "sent", "failed"]);

/** Which statuses each dashboard view shows. Shared so web and api agree. */
export const EMAIL_STATUS_GROUPS = {
  scheduled: ["scheduled", "sending"],
  sent: ["sent", "failed"],
} as const satisfies Record<string, readonly z.infer<typeof emailStatusSchema>[]>;

export const emailViewSchema = z.enum(["scheduled", "sent"]);

/** Request body for POST /emails/schedule — validated on both web (form) and api (middleware). */
export const scheduleEmailsSchema = z.object({
  subject: z.string().trim().min(1, "Add a subject").max(255),
  body: z.string().trim().min(1, "Write the email body"),
  recipients: z.array(z.email()).min(1, "Upload a file with at least one email address"),
  startAt: z.iso.datetime({ message: "Pick a start time" }),
  delayBetweenMs: z.number().int().min(0, "Delay can't be negative"),
  hourlyLimit: z.number().int().positive("Hourly limit must be at least 1"),
});

/** Single email as returned by the API. */
export const emailSchema = z.object({
  id: z.string(),
  recipient: z.email(),
  subject: z.string(),
  body: z.string(),
  status: emailStatusSchema,
  starred: z.boolean(),
  scheduledAt: z.iso.datetime(),
  sentAt: z.iso.datetime().nullable(),
});

export const emailListQuerySchema = z.object({
  status: emailViewSchema,
  q: z.string().trim().max(200).optional(),
});
