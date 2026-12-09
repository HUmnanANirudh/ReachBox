import type { z } from "zod";
import type {
  attachmentSchema,
  emailListQuerySchema,
  emailSchema,
  emailStatusSchema,
  emailViewSchema,
  scheduleEmailsSchema,
} from "../schemas/email";

export type EmailStatus = z.infer<typeof emailStatusSchema>;
export type ScheduleEmailsInput = z.infer<typeof scheduleEmailsSchema>;
export type Email = z.infer<typeof emailSchema>;
export type EmailListQuery = z.infer<typeof emailListQuerySchema>;
export type EmailView = z.infer<typeof emailViewSchema>;
export type Attachment = z.infer<typeof attachmentSchema>;

/** Payload stored on each BullMQ job. */
export interface EmailJobData {
  emailId: string;
}
