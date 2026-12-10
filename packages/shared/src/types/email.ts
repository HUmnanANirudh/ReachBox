import type { z } from "zod";
import type {
  attachmentSchema,
  emailListQuerySchema,
  emailSchema,
  emailStatusSchema,
  emailViewSchema,
  scheduleEmailsSchema,
  sentOutcomeSchema,
  starEmailSchema,
  updateEmailSchema,
} from "../schemas/email";

export type EmailStatus = z.infer<typeof emailStatusSchema>;
export type ScheduleEmailsInput = z.infer<typeof scheduleEmailsSchema>;
export type Email = z.infer<typeof emailSchema>;
export type EmailListQuery = z.infer<typeof emailListQuerySchema>;
export type EmailView = z.infer<typeof emailViewSchema>;
export type UpdateEmailInput = z.infer<typeof updateEmailSchema>;
export type SentOutcome = z.infer<typeof sentOutcomeSchema>;
export type Attachment = z.infer<typeof attachmentSchema>;
export type StarEmailInput = z.infer<typeof starEmailSchema>;
/** GET /emails/counts: rows per dashboard view. */
export type EmailCounts = Record<EmailView, number>;

/** Payload stored on each BullMQ job. */
export interface EmailJobData {
  emailId: string;
}
