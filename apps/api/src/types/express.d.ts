import type { AuthUser } from "@reachbox/shared";

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}
