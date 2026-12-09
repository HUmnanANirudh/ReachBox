import express from "express";
import { createDb } from "@reachbox/database";
import { createEmailQueue, createRedisConnection } from "@reachbox/redis";
import { env } from "./config";
import { createEmailController } from "./controllers";
import { cors, errorHandler, noStore, notFound } from "./middlewares";
import { createEmailRepository } from "./repositories";
import { apiRouter } from "./routes";
import { createEmailService } from "./services";

/** Composition root: wire infra -> repositories -> services -> controllers -> routes. */
export function createApp() {
  const db = createDb(env.DATABASE_URL);
  const redis = createRedisConnection(env.REDIS_URL);
  const emailQueue = createEmailQueue(redis);

  const emailRepo = createEmailRepository(db);
  const emailService = createEmailService({ repo: emailRepo, queue: emailQueue });
  const emailController = createEmailController(emailService);

  const app = express();
  app.disable("x-powered-by");
  app.use(cors(env.WEB_ORIGIN));
  app.use(express.json({ limit: "2mb" }));
  app.use("/api", noStore, apiRouter({ email: emailController }));
  app.use(notFound);
  app.use(errorHandler);

  const close = async () => {
    await emailQueue.close();
    await redis.quit();
  };

  return { app, close };
}
