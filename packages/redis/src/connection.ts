import { RedisClient } from "bun";
import { createBunRedisClient } from "bullmq";

/**
 * Bun's built-in Redis client, wrapped in BullMQ's Bun adapter.
 * The wrap is required: BullMQ only auto-detects clients that expose `disconnect()`,
 * which Bun's RedisClient doesn't, so it would otherwise fall back to loading ioredis.
 * Redis Cloud TLS works by using a `rediss://` URL.
 */
export function createRedisConnection(redisUrl: string) {
  return createBunRedisClient(new RedisClient(redisUrl));
}

export type RedisConnection = ReturnType<typeof createRedisConnection>;
