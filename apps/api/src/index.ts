import { createApp } from "./app";
import { loadApiEnv } from "./config";

const env = loadApiEnv();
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
