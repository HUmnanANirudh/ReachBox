import { createHmac, timingSafeEqual } from "node:crypto";
import { HttpError } from "../lib";
import type { SlackRepository } from "../repositories";

const STATE_TTL_MS = 10 * 60_000;

/**
 * "Connect Slack" via OAuth v2 with the incoming-webhook scope: the user picks a channel
 * on Slack's consent screen and we keep the webhook URL it returns. Without a Slack app
 * configured (no client id/secret) the feature reports itself unavailable.
 */
export function createSlackService(deps: {
  repo: SlackRepository;
  app?: { clientId: string; clientSecret: string };
  redirectUri: string;
}) {
  const { repo, app, redirectUri } = deps;
  const requireApp = () => {
    if (!app) throw new HttpError(404, "Slack isn't set up on this server");
    return app;
  };
  const sign = (payload: string) =>
    createHmac("sha256", requireApp().clientSecret).update(payload).digest("base64url");

  return {
    async status(userId: string) {
      if (!app) return { available: false, channel: null };
      return { available: true, channel: (await repo.find(userId))?.channel ?? null };
    },

    /** Slack's consent URL. `state` names the user and expires, signed so it can't be forged. */
    connectUrl(userId: string) {
      const payload = `${userId}|${Date.now() + STATE_TTL_MS}`;
      const state = `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`;
      const params = new URLSearchParams({
        client_id: requireApp().clientId,
        scope: "incoming-webhook",
        redirect_uri: redirectUri,
        state,
      });
      return `https://slack.com/oauth/v2/authorize?${params}`;
    },

    /** Slack's redirect back: check the state, then trade the code for the webhook. */
    async complete(code: string, state: string) {
      const { clientId, clientSecret } = requireApp();
      const [encoded = "", signature = ""] = state.split(".");
      const payload = Buffer.from(encoded, "base64url").toString();
      const expected = sign(payload);
      const cut = payload.lastIndexOf("|");
      const valid =
        signature.length === expected.length &&
        timingSafeEqual(Buffer.from(signature), Buffer.from(expected)) &&
        Number(payload.slice(cut + 1)) > Date.now();
      if (!valid) throw new HttpError(400, "This Slack link expired. Try connecting again.");

      const res = await fetch("https://slack.com/api/oauth.v2.access", {
        method: "POST",
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: redirectUri,
        }),
      });
      const body = (await res.json()) as {
        ok: boolean;
        error?: string;
        incoming_webhook?: { url: string; channel: string };
      };
      if (!body.ok || !body.incoming_webhook) {
        throw new HttpError(502, `Slack refused the connection (${body.error ?? "no webhook"})`);
      }
      await repo.save(
        payload.slice(0, cut),
        body.incoming_webhook.url,
        body.incoming_webhook.channel,
      );
    },

    disconnect: (userId: string) => repo.remove(userId),
  };
}

export type SlackService = ReturnType<typeof createSlackService>;
