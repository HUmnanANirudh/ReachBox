import { createDb, runMigrations } from "@reachbox/database";
import { createApp } from "./app";
import { loadApiEnv } from "./config";

const env = loadApiEnv();
// The schema is always current before the first request; a no-op once applied.
await runMigrations(createDb(env.DATABASE_URL));
const { app, close } = createApp(env);

const server = app.listen(env.PORT, () => {
  console.log(`api listening on http://localhost:${env.PORT}`);
});

const shutdown = () => {
  server.close(async () => {
    await close();
    process.exit(0);
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
