import { z } from "zod";

export const emailStatusSchema = z.enum(["scheduled", "sending", "sent", "failed"]);

/** Which statuses each dashboard view shows. Shared so web and api agree. */
export const EMAIL_STATUS_GROUPS = {
  scheduled: ["scheduled", "sending"],
  sent: ["sent", "failed"],
} as const satisfies Record<string, readonly z.infer<typeof emailStatusSchema>[]>;

export const emailViewSchema = z.enum(["scheduled", "sent"]);

/** File metadata. Bytes travel separately (multipart upload); only this is stored on the email. */
export const attachmentSchema = z.object({
  name: z.string().min(1).max(255),
  size: z.number().int().nonnegative(),
  contentType: z.string(),
});

export const MAX_ATTACHMENTS = 10;
export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

/** Request body for POST /emails/schedule — validated on both web (form) and api (middleware). */
export const scheduleEmailsSchema = z.object({
  sender: z.email("Pick a sender"),
  subject: z.string().trim().min(1, "Add a subject").max(255),
  body: z.string().trim().min(1, "Write the email body"),
  recipients: z.array(z.email()).min(1, "Add at least one recipient or upload a list"),
  startAt: z.iso.datetime({ message: "Pick a start time" }),
  delayBetweenMs: z.number().int().min(0, "Delay can't be negative"),
  hourlyLimit: z.number().int().positive("Hourly limit must be at least 1"),
  attachments: z
    .array(attachmentSchema)
    .max(MAX_ATTACHMENTS, `Attach up to ${MAX_ATTACHMENTS} files`)
    .refine(
      (files) => files.every((f) => f.size <= MAX_ATTACHMENT_BYTES),
      "Each attachment must be 10 MB or smaller",
    ),
});

/** Single email as returned by the API. */
export const emailSchema = z.object({
  id: z.string(),
  sender: z.email(),
  recipient: z.email(),
  subject: z.string(),
  body: z.string(),
  status: emailStatusSchema,
  starred: z.boolean(),
  attachments: z.array(attachmentSchema),
  scheduledAt: z.iso.datetime(),
  sentAt: z.iso.datetime().nullable(),
});

export const emailListQuerySchema = z.object({
  status: emailViewSchema,
  q: z.string().trim().max(200).optional(),
});
