import type { Request, Response } from "express";
import type {
  ApiSuccess,
  Email,
  EmailListQuery,
  Paginated,
  ScheduleEmailsInput,
} from "@reachbox/shared";
import type { EmailService } from "../services";

export function createEmailController(service: EmailService) {
  return {
    async list(req: Request, res: Response<ApiSuccess<Paginated<Email>>>) {
      const data = await service.list(req.user!.id, res.locals.query as EmailListQuery);
      res.json({ data });
    },

    async schedule(req: Request<unknown, unknown, ScheduleEmailsInput>, res: Response) {
      const data = await service.schedule(req.user!.id, req.body);
      res.status(201).json({ data });
    },
  };
}

export type EmailController = ReturnType<typeof createEmailController>;
