import type { RequestHandler } from "express";
import { z } from "zod";
import { HttpError } from "../lib";

/** Validates req.body against a shared zod schema and replaces it with the parsed value. */
export const validateBody =
  <T extends z.ZodType>(schema: T): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success)
      throw new HttpError(400, "Validation failed", z.flattenError(result.error));
    req.body = result.data;
    next();
  };

/** Parses req.query; read the result from res.locals.query (req.query is read-only in Express 5). */
export const validateQuery =
  <T extends z.ZodType>(schema: T): RequestHandler =>
  (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) throw new HttpError(400, "Invalid query", z.flattenError(result.error));
    res.locals.query = result.data;
    next();
  };
