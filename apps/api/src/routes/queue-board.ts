import { createBullBoard } from "@bull-board/api";
import { BullMQAdapter } from "@bull-board/api/bullMQAdapter";
import { ExpressAdapter } from "@bull-board/express";
import type { EmailQueue } from "@reachbox/redis";
import type { RequestHandler } from "express";
import { timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const QUEUE_BOARD_PATH = "/api/admin/queues";

// The bundled image has no node_modules, so the Dockerfile copies the board's UI files
// next to dist/. From source this path doesn't exist and the package resolves normally.
const bundledUi = fileURLToPath(new URL("../bull-board-ui", import.meta.url));

/** Browser basic auth: the board is opened by navigation, so it can't send a bearer token. */
const basicAuth =
  (password: string): RequestHandler =>
  (req, res, next) => {
    const encoded = req.get("authorization")?.replace(/^Basic /, "") ?? "";
    const given = Buffer.from(
      Buffer.from(encoded, "base64").toString().split(":").slice(1).join(":"),
    );
    const expected = Buffer.from(password);
    if (given.length === expected.length && timingSafeEqual(given, expected)) return next();
    res.set("WWW-Authenticate", 'Basic realm="ReachBox queues"').status(401).end();
  };

/**
 * Live view of the send queue (Bull Board). Open in development; in production only
 * behind BULL_BOARD_PASSWORD (any username), and not mounted at all without one.
 */
export function queueBoard(queue: EmailQueue, opts: { open: boolean; password?: string }) {
  if (!opts.open && !opts.password) return [];
  const server = new ExpressAdapter();
  server.setBasePath(QUEUE_BOARD_PATH);
  createBullBoard({
    queues: [new BullMQAdapter(queue)],
    serverAdapter: server,
    options: { uiBasePath: existsSync(bundledUi) ? bundledUi : undefined },
  });
  return [...(opts.password ? [basicAuth(opts.password)] : []), server.getRouter()];
}
