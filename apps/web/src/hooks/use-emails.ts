import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { EmailListQuery } from "@reachbox/shared";
import { emailsApi } from "@/api";

export const emailKeys = {
  all: ["emails"] as const,
  list: (status: EmailListQuery["status"]) => [...emailKeys.all, status] as const,
};

export function useEmails(status: EmailListQuery["status"]) {
  return useQuery({ queryKey: emailKeys.list(status), queryFn: () => emailsApi.list(status) });
}

export function useScheduleEmails() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: emailsApi.schedule,
    onSuccess: () => qc.invalidateQueries({ queryKey: emailKeys.all }),
  });
}
