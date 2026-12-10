import { isAxiosError } from "axios";
import type {
  ApiSuccess,
  Attachment,
  Email,
  EmailCounts,
  EmailListQuery,
  Paginated,
  ScheduleEmailsInput,
  UpdateEmailInput,
} from "@reachbox/shared";
import { api } from "@/lib/api-client";

export class EmailNotFoundError extends Error {
  constructor(id: string) {
    super(`Email ${id} not found`);
  }
}

/** The email already started sending (or went out) and can no longer change. */
export class EmailLockedError extends Error {
  constructor() {
    super("This email is no longer scheduled");
  }
}

/** Unwraps `{ data }` and turns 404/409 on a single email into typed errors. */
async function unwrap<T>(request: Promise<{ data: ApiSuccess<T> }>, id?: string): Promise<T> {
  try {
    return (await request).data.data;
  } catch (error) {
    if (id && isAxiosError(error)) {
      if (error.response?.status === 404) throw new EmailNotFoundError(id);
      if (error.response?.status === 409) throw new EmailLockedError();
    }
    throw error;
  }
}

/** Uploads one file's bytes; the returned id is what an email references. */
const upload = (file: File) =>
  unwrap<Attachment>(
    api.post("/attachments", file, {
      headers: {
        "Content-Type": file.type || "application/octet-stream",
        "X-File-Name": encodeURIComponent(file.name),
      },
    }),
  );

/** Files already stored (they have an id), then the newly picked ones once uploaded. */
const withUploads = async (attachments: Attachment[], files: File[]) => [
  ...attachments.filter((a) => a.id),
  ...(await Promise.all(files.map(upload))),
];

export const emailsApi = {
  list: (params: EmailListQuery) => unwrap<Paginated<Email>>(api.get("/emails", { params })),
  get: (id: string) => unwrap<Email>(api.get(`/emails/${id}`), id),
  counts: () => unwrap<EmailCounts>(api.get("/emails/counts")),
  senders: () => unwrap<string[]>(api.get("/senders")),
  setStarred: async (id: string, starred: boolean) => {
    await unwrap(api.put(`/emails/${id}/star`, { starred }), id);
  },
  update: async (id: string, input: UpdateEmailInput, files: File[]) =>
    unwrap<Email>(
      api.patch(`/emails/${id}`, {
        ...input,
        attachments: await withUploads(input.attachments, files),
      }),
      id,
    ),
  schedule: async (input: ScheduleEmailsInput, files: File[]) =>
    unwrap<{ count: number }>(
      api.post("/emails/schedule", {
        ...input,
        attachments: await withUploads(input.attachments, files),
      }),
    ),
};
