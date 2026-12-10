import { expect, test } from "bun:test";
import { createHourlyLimit } from "./hourly-limit";

function fakeRedis() {
  const counts = new Map<string, number>();
  return {
    counts,
    incr: async (key: string) => {
      counts.set(key, (counts.get(key) ?? 0) + 1);
      return counts.get(key)!;
    },
    expire: async () => 1,
  };
}

const at = (iso: string) => new Date(iso).getTime();

test("allows up to the cap, then points at the next hour window", async () => {
  const limit = createHourlyLimit(fakeRedis(), 2);
  const now = at("2026-01-05T09:20:00Z");
  expect(await limit.take("a@x.io", now)).toBeNull();
  expect(await limit.take("a@x.io", now)).toBeNull();
  expect((await limit.take("a@x.io", now))?.toISOString()).toBe("2026-01-05T10:00:00.000Z");
});

test("counts each sender and each hour separately", async () => {
  const limit = createHourlyLimit(fakeRedis(), 1);
  expect(await limit.take("a@x.io", at("2026-01-05T09:00:00Z"))).toBeNull();
  expect(await limit.take("b@x.io", at("2026-01-05T09:00:00Z"))).toBeNull();
  expect(await limit.take("a@x.io", at("2026-01-05T10:00:00Z"))).toBeNull();
});
