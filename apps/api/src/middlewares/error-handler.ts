import type { ErrorRequestHandler, RequestHandler } from "express";
import type { ApiError } from "@reachbox/shared";
import { HttpError } from "../lib";

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: { message: "Not found" } } satisfies ApiError);
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res
      .status(err.status)
      .json({ error: { message: err.message, issues: err.issues } } satisfies ApiError);
    return;
  }
  // body-parser's own errors (bad JSON, too large) carry a safe 4xx status.
  if (err?.expose && err.status < 500) {
    res.status(err.status).json({ error: { message: err.message } } satisfies ApiError);
    return;
  }
  console.error(err);
  res.status(500).json({ error: { message: "Internal server error" } } satisfies ApiError);
};
