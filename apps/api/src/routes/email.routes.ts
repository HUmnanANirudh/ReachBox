import { Router, type RequestHandler } from "express";
import {
  emailListQuerySchema,
  scheduleEmailsSchema,
  starEmailSchema,
  updateEmailSchema,
} from "@reachbox/shared";
import { z } from "zod";
import type { EmailController } from "../controllers";
import { HttpError } from "../lib";
import { validateBody, validateQuery } from "../middlewares";

const uuid = z.uuid();

export function emailRoutes(controller: EmailController, requireAuth: RequestHandler) {
  const router = Router();
  router.use(requireAuth);
  // A malformed id can't match a row; answer 404 instead of a Postgres cast error.
  router.param("id", (_req, _res, next, id: string) => {
    if (!uuid.safeParse(id).success) throw new HttpError(404, "Email not found");
    next();
  });

  router.get("/", validateQuery(emailListQuerySchema), controller.list);
  router.get("/counts", controller.counts);
  router.post("/schedule", validateBody(scheduleEmailsSchema), controller.schedule);
  router.get("/:id", controller.get);
  router.patch("/:id", validateBody(updateEmailSchema), controller.update);
  router.put("/:id/star", validateBody(starEmailSchema), controller.star);
  return router;
}
