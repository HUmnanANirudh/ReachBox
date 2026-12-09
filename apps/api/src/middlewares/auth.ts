import type { RequestHandler } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "../config";
import { HttpError } from "../lib";

// Neon Auth issues EdDSA JWTs; the browser gets one via authClient.token().
const jwks = createRemoteJWKSet(new URL(env.NEON_AUTH_JWKS_URL));

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw new HttpError(401, "Unauthorized");

  try {
    const { payload } = await jwtVerify(header.slice(7), jwks);
    if (!payload.sub) throw new Error("missing sub");
    req.user = {
      id: payload.sub,
      email: String(payload.email ?? ""),
      name: typeof payload.name === "string" ? payload.name : undefined,
    };
    next();
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }
};
