import type { ApiSuccess } from "@reachbox/shared";
import { api } from "@/lib/api-client";

export interface SlackStatus {
  /** False when the server has no Slack app configured; hide the feature then. */
  available: boolean;
  /** The connected channel, e.g. "#alerts", or null. */
  channel: string | null;
}

export const slackApi = {
  status: async () => (await api.get<ApiSuccess<SlackStatus>>("/slack")).data.data,
  /** Slack's consent page; the browser goes there and comes back to /scheduled. */
  connectUrl: async () =>
    (await api.post<ApiSuccess<{ url: string }>>("/slack/connect")).data.data.url,
  disconnect: () => api.delete("/slack"),
};
