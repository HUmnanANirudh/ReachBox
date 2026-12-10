import express, { Router, type RequestHandler } from "express";
import { MAX_ATTACHMENT_BYTES } from "@reachbox/shared";
import type { EmailController } from "../controllers";
import { emailRoutes } from "./email.routes";

export function apiRouter(controllers: { email: EmailController }, requireAuth: RequestHandler) {
  const router = Router();
  router.get("/health", (_req, res) => {
    res.json({ data: { status: "ok" } });
  });
  router.get("/senders", requireAuth, controllers.email.senders);
  // Raw bytes, one file per request; the name travels in X-File-Name.
  router.post(
    "/attachments",
    requireAuth,
    express.raw({ type: () => true, limit: MAX_ATTACHMENT_BYTES }),
    controllers.email.upload,
  );
  router.use("/emails", emailRoutes(controllers.email, requireAuth));
  return router;
}
