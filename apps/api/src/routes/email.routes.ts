import { Router } from "express";
import { emailListQuerySchema, scheduleEmailsSchema } from "@reachbox/shared";
import type { EmailController } from "../controllers";
import { requireAuth, validateBody, validateQuery } from "../middlewares";

export function emailRoutes(controller: EmailController) {
  const router = Router();
  router.use(requireAuth);
  router.get("/", validateQuery(emailListQuerySchema), controller.list);
  router.post("/schedule", validateBody(scheduleEmailsSchema), controller.schedule);
  return router;
}
