import type { RequestHandler } from "express";

/** API responses are per-user; stop Firebase Hosting's CDN (or any proxy) from caching them. */
export const noStore: RequestHandler = (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
};
