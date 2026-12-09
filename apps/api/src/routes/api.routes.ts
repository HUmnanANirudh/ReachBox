import { Router } from "express";
import type { EmailController } from "../controllers";
import { emailRoutes } from "./email.routes";

export function apiRouter(controllers: { email: EmailController }) {
  const router = Router();
  router.get("/health", (_req, res) => {
    res.json({ data: { status: "ok" } });
  });
  router.use("/emails", emailRoutes(controllers.email));
  return router;
}
