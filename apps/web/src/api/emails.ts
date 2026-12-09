import type { ApiSuccess, Email, EmailListQuery, ScheduleEmailsInput } from "@reachbox/shared";
import { api } from "@/lib";

export const emailsApi = {
  list: async (status: EmailListQuery["status"]) =>
    (await api.get<ApiSuccess<Email[]>>("/emails", { params: { status } })).data.data,

  schedule: async (input: ScheduleEmailsInput) =>
    (await api.post<ApiSuccess<{ count: number }>>("/emails/schedule", input)).data.data,
};
