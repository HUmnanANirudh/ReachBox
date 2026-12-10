import express from "express";
import { createDb } from "@reachbox/database";
import { createEmailQueue, createRedisConnection } from "@reachbox/redis";
import type { ApiEnv } from "./config";
import { createEmailController } from "./controllers";
import { cors, createRequireAuth, errorHandler, noStore, notFound } from "./middlewares";
import { createEmailRepository } from "./repositories";
import { apiRouter, QUEUE_BOARD_PATH, queueBoard } from "./routes";
import { createEmailService } from "./services";

/** Composition root: wire infra -> repositories -> services -> controllers -> routes. */
export function createApp(env: ApiEnv) {
  const db = createDb(env.DATABASE_URL);
  const redis = createRedisConnection(env.REDIS_URL);
  const emailQueue = createEmailQueue(redis);

  const emailService = createEmailService({
    repo: createEmailRepository(db),
    queue: emailQueue,
    senders: env.SMTP_SENDERS.map((s) => s.user),
  });

  const app = express();
  app.disable("x-powered-by");
  app.use(cors(env.WEB_ORIGIN));
  app.use(express.json({ limit: "2mb" }));
  const board = queueBoard(emailQueue, {
    open: env.NODE_ENV === "development",
    password: env.BULL_BOARD_PASSWORD,
  });
  if (board.length) app.use(QUEUE_BOARD_PATH, ...board);
  app.use(
    "/api",
    noStore,
    apiRouter(
      { email: createEmailController(emailService) },
      createRequireAuth(env.NEON_AUTH_JWKS_URL),
    ),
  );
  app.use(notFound);
  app.use(errorHandler);

  const close = async () => {
    await emailQueue.close();
    await redis.quit();
  };

  return { app, close };
}
