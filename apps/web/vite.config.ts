import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";

const root = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig(({ mode }) => {
  // Single .env at the repo root; only VITE_* reach the browser.
  const env = loadEnv(mode, root, "");
  return {
    envDir: root,
    plugins: [react(), tailwindcss()],
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    server: {
      port: 5173,
      proxy: { "/api": env.API_PROXY_TARGET ?? `http://localhost:${env.PORT ?? 4000}` },
    },
  };
});
