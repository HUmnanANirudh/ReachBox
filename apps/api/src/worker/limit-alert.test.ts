import { expect, test } from "bun:test";
import { createLimitAlert } from "./limit-alert";

const redis = () => {
  const keys = new Set<string>();
  return {
    send: async (_cmd: string, [key]: string[]) => (keys.has(key!) ? null : (keys.add(key!), "OK")),
  };
};
const email = { userId: "u1", sender: "a@test.io" };
const window = new Date("2026-12-10T15:00:00Z");

test("posts once per user, sender and window", async () => {
  const posts: string[] = [];
  const alert = createLimitAlert({
    redis: redis(),
    findWebhook: async () => "https://hooks.slack.test/x",
    post: (async (url: string) => (posts.push(url), new Response("ok"))) as typeof fetch,
  });
  await alert(email, window);
  await alert(email, window);
  await alert({ ...email, sender: "b@test.io" }, window);
  expect(posts.length).toBe(2);
});

test("stays quiet without a connected webhook", async () => {
  let posted = false;
  const alert = createLimitAlert({
    redis: redis(),
    findWebhook: async () => undefined,
    post: (async () => ((posted = true), new Response())) as typeof fetch,
  });
  await alert(email, window);
  expect(posted).toBe(false);
});
