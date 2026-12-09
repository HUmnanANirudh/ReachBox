import { z } from "zod";

export const emailStatusSchema = z.enum(["scheduled", "sending", "sent", "failed"]);

/** Request body for POST /emails/schedule — validated on both web (form) and api (middleware). */
export const scheduleEmailsSchema = z.object({
  subject: z.string().trim().min(1, "Subject is required").max(255),
  body: z.string().trim().min(1, "Body is required"),
  recipients: z.array(z.email()).min(1, "At least one recipient is required"),
  startAt: z.iso.datetime(),
  delayBetweenMs: z.number().int().min(0),
  hourlyLimit: z.number().int().positive(),
});

/** Single email as returned by the API. */
export const emailSchema = z.object({
  id: z.string(),
  recipient: z.email(),
  subject: z.string(),
  status: emailStatusSchema,
  scheduledAt: z.iso.datetime(),
  sentAt: z.iso.datetime().nullable(),
});

export const emailListQuerySchema = z.object({
  status: z.enum(["scheduled", "sent"]),
});
