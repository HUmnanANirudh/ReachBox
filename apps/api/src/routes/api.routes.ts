import { Router, type RequestHandler } from "express";
import type { EmailController } from "../controllers";
import { emailRoutes } from "./email.routes";

export function apiRouter(controllers: { email: EmailController }, requireAuth: RequestHandler) {
  const router = Router();
  router.get("/health", (_req, res) => {
    res.json({ data: { status: "ok" } });
  });
  router.get("/senders", requireAuth, controllers.email.senders);
  router.use("/emails", emailRoutes(controllers.email, requireAuth));
  return router;
}
