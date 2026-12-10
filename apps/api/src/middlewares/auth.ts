import type { RequestHandler } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { HttpError } from "../lib";

/** Verifies the Neon Auth JWT (EdDSA, from authClient.token()) against the JWKS. */
export function createRequireAuth(jwksUrl: string): RequestHandler {
  const jwks = createRemoteJWKSet(new URL(jwksUrl));
  return async (req, _res, next) => {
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
}
