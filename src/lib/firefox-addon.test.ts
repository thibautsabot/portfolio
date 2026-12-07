import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { getFirefoxAddonStats } from "./firefox-addon.ts";

const answerWith = (response: Response | Error) =>
  mock.method(globalThis, "fetch", async () => {
    if (response instanceof Error) throw response;
    return response;
  });

afterEach(() => mock.restoreAll());

await test("asks Mozilla for the add-on and returns its users and rating", async () => {
  const fetch = answerWith(Response.json({ average_daily_users: 1234, ratings: { count: 12, average: 4.5 } }));
  assert.deepEqual(await getFirefoxAddonStats("unlocker-for-google-maps"), {
    users: 1234,
    rating: 4.5,
    reviewCount: 12,
  });
  assert.equal(
    fetch.mock.calls[0]?.arguments[0],
    "https://addons.mozilla.org/api/v5/addons/addon/unlocker-for-google-maps/",
  );
});

await test("has no rating until someone reviews it", async () => {
  answerWith(Response.json({ average_daily_users: 3, ratings: { count: 0, average: 0 } }));
  assert.deepEqual(await getFirefoxAddonStats("new-addon"), { users: 3, rating: null, reviewCount: 0 });
});

await test("keeps the user count when Mozilla sends no ratings", async () => {
  answerWith(Response.json({ average_daily_users: 7 }));
  assert.deepEqual(await getFirefoxAddonStats("addon"), { users: 7, rating: null, reviewCount: 0 });
});

await test("returns null when Mozilla refuses, answers something unexpected, or cannot be reached", async () => {
  for (const response of [
    new Response("not found", { status: 404 }),
    Response.json({ detail: "Not found." }),
    Response.json({ average_daily_users: "1234" }),
    new Error("network down"),
  ]) {
    answerWith(response);
    assert.equal(await getFirefoxAddonStats("addon"), null);
    mock.restoreAll();
  }
});
