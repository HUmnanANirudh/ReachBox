import type { Request, Response } from "express";
import type { SlackService } from "../services";

export function createSlackController(service: SlackService, webOrigin: string) {
  return {
    async status(req: Request, res: Response) {
      res.json({ data: await service.status(req.user!.id) });
    },

    /** The browser navigates to this URL itself; an API call can't follow Slack's redirect. */
    connect(req: Request, res: Response) {
      res.json({ data: { url: service.connectUrl(req.user!.id) } });
    },

    /** Slack redirects the browser here, so the answer is a redirect back into the app. */
    async callback(req: Request, res: Response) {
      const { code, state } = req.query;
      const ok =
        typeof code === "string" &&
        typeof state === "string" &&
        (await service.complete(code, state).then(
          () => true,
          (error: Error) => (console.error("slack connect failed:", error.message), false),
        ));
      res.redirect(`${webOrigin}/scheduled#slack-${ok ? "connected" : "failed"}`);
    },

    async disconnect(req: Request, res: Response) {
      await service.disconnect(req.user!.id);
      res.status(204).end();
    },
  };
}

export type SlackController = ReturnType<typeof createSlackController>;
