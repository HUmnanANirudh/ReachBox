import express from "express";
import { createDb } from "@reachbox/database";
import { createEmailQueue, createRedisConnection } from "@reachbox/redis";
import type { ApiEnv } from "./config";
import { createEmailController, createSlackController } from "./controllers";
import { cors, createRequireAuth, errorHandler, noStore, notFound } from "./middlewares";
import {
  createEmailRepository,
  createSearchRepository,
  createSlackRepository,
} from "./repositories";
import { apiRouter, QUEUE_BOARD_PATH, queueBoard } from "./routes";
import { createEmailService, createSlackService } from "./services";

/** Composition root: wire infra -> repositories -> services -> controllers -> routes. */
export function createApp(env: ApiEnv) {
  const db = createDb(env.DATABASE_URL);
  const redis = createRedisConnection(env.REDIS_URL);
  const emailQueue = createEmailQueue(redis);

  const emailRepo = createEmailRepository(db);
  const search = env.ELASTICSEARCH_URL ? createSearchRepository(env.ELASTICSEARCH_URL) : undefined;
  // First run against an empty cluster: build the index from Postgres in the background.
  search
    ?.ensure(emailRepo.searchDocs)
    .catch((error) => console.error("search backfill failed:", error));

  const emailService = createEmailService({
    repo: emailRepo,
    search,
    queue: emailQueue,
    senders: env.SMTP_SENDERS.map((s) => s.user),
  });

  const slackService = createSlackService({
    repo: createSlackRepository(db),
    app:
      env.SLACK_CLIENT_ID && env.SLACK_CLIENT_SECRET
        ? { clientId: env.SLACK_CLIENT_ID, clientSecret: env.SLACK_CLIENT_SECRET }
        : undefined,
    // Through the web origin: Vite and Firebase both forward /api to this server.
    redirectUri: `${env.WEB_ORIGIN}/api/slack/callback`,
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
      {
        email: createEmailController(emailService),
        slack: createSlackController(slackService, env.WEB_ORIGIN),
      },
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
