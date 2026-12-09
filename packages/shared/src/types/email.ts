import type { z } from "zod";
import type {
  emailListQuerySchema,
  emailSchema,
  emailStatusSchema,
  scheduleEmailsSchema,
} from "../schemas/email";

export type EmailStatus = z.infer<typeof emailStatusSchema>;
export type ScheduleEmailsInput = z.infer<typeof scheduleEmailsSchema>;
export type Email = z.infer<typeof emailSchema>;
export type EmailListQuery = z.infer<typeof emailListQuerySchema>;

/** Payload stored on each BullMQ job. */
export interface EmailJobData {
  emailId: string;
}
