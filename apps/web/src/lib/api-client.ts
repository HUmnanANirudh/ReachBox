import { create, isAxiosError } from "axios";
import type { ApiError } from "@reachbox/shared";
import { authClient } from "./auth-client";

export const api = create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
});

// Attach the Neon Auth JWT so the API can verify it against the JWKS.
// The Neon wrapper puts the JWT in session.token and caches the session.
api.interceptors.request.use(async (config) => {
  const { data } = await authClient.getSession();
  const token = data?.session.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function getErrorMessage(error: unknown): string {
  if (isAxiosError<ApiError>(error)) return error.response?.data.error.message ?? error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong";
}
