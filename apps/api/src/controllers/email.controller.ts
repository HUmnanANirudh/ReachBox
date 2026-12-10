import type { Request, Response } from "express";
import type {
  EmailListQuery,
  ScheduleEmailsInput,
  StarEmailInput,
  UpdateEmailInput,
} from "@reachbox/shared";
import type { EmailService } from "../services";

type WithId = Request<{ id: string }>;

export function createEmailController(service: EmailService) {
  return {
    senders(_req: Request, res: Response) {
      res.json({ data: service.senders() });
    },

    async upload(req: Request, res: Response) {
      const file = await service.upload(req.user!.id, {
        name: decodeURIComponent(req.get("X-File-Name") ?? ""),
        contentType: req.get("Content-Type") ?? "application/octet-stream",
        content: Buffer.isBuffer(req.body) ? req.body : new Uint8Array(),
      });
      res.status(201).json({ data: file });
    },

    async list(req: Request, res: Response) {
      res.json({ data: await service.list(req.user!.id, res.locals.query as EmailListQuery) });
    },

    async counts(req: Request, res: Response) {
      res.json({ data: await service.counts(req.user!.id) });
    },

    async get(req: WithId, res: Response) {
      res.json({ data: await service.get(req.user!.id, req.params.id) });
    },

    async schedule(req: Request<unknown, unknown, ScheduleEmailsInput>, res: Response) {
      res.status(201).json({ data: await service.schedule(req.user!.id, req.body) });
    },

    async update(req: Request<{ id: string }, unknown, UpdateEmailInput>, res: Response) {
      res.json({ data: await service.update(req.user!.id, req.params.id, req.body) });
    },

    async star(req: Request<{ id: string }, unknown, StarEmailInput>, res: Response) {
      await service.setStarred(req.user!.id, req.params.id, req.body.starred);
      res.status(204).end();
    },
  };
}

export type EmailController = ReturnType<typeof createEmailController>;
