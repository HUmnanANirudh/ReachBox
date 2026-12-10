import { z } from "zod";
import {
  DEFAULT_PAGE_SIZE,
  MAX_ATTACHMENT_BYTES,
  MAX_ATTACHMENTS,
  MAX_RECIPIENTS,
  PAGE_SIZES,
  SENT_OUTCOMES,
} from "../constants";

export const emailStatusSchema = z.enum(["scheduled", "sending", "sent", "failed"]);

/** Which statuses each dashboard view shows. Shared so web and api agree. */
export const EMAIL_STATUS_GROUPS = {
  scheduled: ["scheduled", "sending"],
  sent: ["sent", "failed"],
} as const satisfies Record<string, readonly z.infer<typeof emailStatusSchema>[]>;

export const emailViewSchema = z.enum(["scheduled", "sent"]);

/**
 * File metadata. The bytes go up first (POST /attachments), which returns the id;
 * a file picked in the browser has no id until then.
 */
export const attachmentSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().min(1).max(255),
  size: z.number().int().nonnegative(),
  contentType: z.string(),
});

const subjectSchema = z.string().trim().min(1, "Add a subject").max(255);
const bodySchema = z.string().trim().min(1, "Write the email body");
const attachmentsSchema = z
  .array(attachmentSchema)
  .max(MAX_ATTACHMENTS, `Attach up to ${MAX_ATTACHMENTS} files`)
  .refine(
    (files) => files.every((f) => f.size <= MAX_ATTACHMENT_BYTES),
    "Each attachment must be 10 MB or smaller",
  );

/** Request body for POST /emails/schedule — validated on both web (form) and api (middleware). */
export const scheduleEmailsSchema = z.object({
  sender: z.email("Pick a sender"),
  subject: subjectSchema,
  body: bodySchema,
  recipients: z
    .array(z.email())
    .min(1, "Add at least one recipient or upload a list")
    .max(MAX_RECIPIENTS, `Up to ${MAX_RECIPIENTS.toLocaleString("en")} recipients per campaign`),
  startAt: z.iso.datetime({ message: "Pick a start time" }),
  delayBetweenMs: z.number().int().min(0, "Delay can't be negative"),
  hourlyLimit: z.number().int().positive("Hourly limit must be at least 1"),
  attachments: attachmentsSchema,
});

/** Request body for PATCH /emails/:id. Only emails still in "scheduled" can change. */
export const updateEmailSchema = z.object({
  subject: subjectSchema,
  body: bodySchema,
  scheduledAt: z.iso.datetime({ message: "Pick a send time" }),
  attachments: attachmentsSchema,
});

/** Request body for PUT /emails/:id/star. */
export const starEmailSchema = z.object({ starred: z.boolean() });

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

/** Narrows the Sent view to delivered or failed emails. */
export const sentOutcomeSchema = z.enum(SENT_OUTCOMES);

/** GET /emails query string. Values arrive as strings, hence the coercion. */
export const emailListQuerySchema = z.object({
  status: emailViewSchema,
  q: z.string().trim().max(200).optional(),
  starred: z.stringbool().optional(),
  outcome: sentOutcomeSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce
    .number()
    .int()
    .refine((n) => (PAGE_SIZES as readonly number[]).includes(n), {
      message: `Page size must be one of ${PAGE_SIZES.join(", ")}`,
    })
    .default(DEFAULT_PAGE_SIZE),
});
