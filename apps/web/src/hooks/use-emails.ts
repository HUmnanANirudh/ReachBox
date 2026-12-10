import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Email,
  EmailListQuery,
  Paginated,
  ScheduleEmailsInput,
  UpdateEmailInput,
} from "@reachbox/shared";
import { EmailNotFoundError, emailsApi } from "@/api";

export const emailKeys = {
  all: ["emails"] as const,
  list: (query: EmailListQuery) => [...emailKeys.all, "list", query] as const,
  counts: () => [...emailKeys.all, "counts"] as const,
  detail: (id: string) => [...emailKeys.all, "detail", id] as const,
};

export function useEmails(query: EmailListQuery) {
  return useQuery({
    queryKey: emailKeys.list(query),
    queryFn: () => emailsApi.list(query),
    // Keep the current rows on screen while a new search loads.
    placeholderData: keepPreviousData,
  });
}

export function useEmail(id: string) {
  return useQuery({
    queryKey: emailKeys.detail(id),
    queryFn: () => emailsApi.get(id),
    retry: (count, error) => !(error instanceof EmailNotFoundError) && count < 2,
  });
}

/** Mailboxes the API can send from; they change only with the server's config. */
export function useSenders() {
  return useQuery({ queryKey: ["senders"], queryFn: emailsApi.senders, staleTime: Infinity });
}

export function useEmailCounts() {
  return useQuery({ queryKey: emailKeys.counts(), queryFn: emailsApi.counts });
}

/** Optimistic star toggle: the icon flips instantly and rolls back on error. */
export function useToggleStar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, starred }: { id: string; starred: boolean }) =>
      emailsApi.setStarred(id, starred),
    onMutate: async ({ id, starred }) => {
      await qc.cancelQueries({ queryKey: emailKeys.all });
      const snapshot = [
        ...qc.getQueriesData<Paginated<Email>>({ queryKey: [...emailKeys.all, "list"] }),
        ...qc.getQueriesData<Email>({ queryKey: emailKeys.detail(id) }),
      ];
      qc.setQueriesData<Paginated<Email>>(
        { queryKey: [...emailKeys.all, "list"] },
        (page) =>
          page && {
            ...page,
            items: page.items.map((row) => (row.id === id ? { ...row, starred } : row)),
          },
      );
      qc.setQueryData<Email>(emailKeys.detail(id), (email) => email && { ...email, starred });
      return { snapshot };
    },
    onError: (_error, _vars, context) => {
      context?.snapshot.forEach(([key, data]) => qc.setQueryData(key, data));
    },
    // A "starred only" list must drop/gain rows once the server agrees.
    onSettled: () => qc.invalidateQueries({ queryKey: [...emailKeys.all, "list"] }),
  });
}

export function useScheduleEmails() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ input, files }: { input: ScheduleEmailsInput; files: File[] }) =>
      emailsApi.schedule(input, files),
    onSuccess: () => qc.invalidateQueries({ queryKey: emailKeys.all }),
  });
}

export function useUpdateEmail(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ input, files }: { input: UpdateEmailInput; files: File[] }) =>
      emailsApi.update(id, input, files),
    onSuccess: (email) => {
      qc.setQueryData(emailKeys.detail(id), email);
      return qc.invalidateQueries({ queryKey: [...emailKeys.all, "list"] });
    },
  });
}
