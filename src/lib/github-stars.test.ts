import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { getGithubStarCount } from "./github-stars.ts";

const REPOSITORY = "https://github.com/thibautsabot/streamdeck-plugin-smartthings";

const answerWith = (response: Response | Error) =>
  mock.method(globalThis, "fetch", async () => {
    if (response instanceof Error) throw response;
    return response;
  });

afterEach(() => mock.restoreAll());

test("asks the GitHub API for the repository and returns its star count", async () => {
  const fetch = answerWith(Response.json({ stargazers_count: 66 }));
  assert.equal(await getGithubStarCount(REPOSITORY), 66);
  assert.equal(
    fetch.mock.calls[0]?.arguments[0],
    "https://api.github.com/repos/thibautsabot/streamdeck-plugin-smartthings",
  );
});

test("accepts a trailing slash", async () => {
  answerWith(Response.json({ stargazers_count: 3 }));
  assert.equal(await getGithubStarCount(`${REPOSITORY}/`), 3);
});

test("returns null without calling GitHub when the URL is not a repository", async () => {
  const fetch = answerWith(Response.json({ stargazers_count: 1 }));
  for (const url of ["https://gitlab.com/owner/name", "https://github.com/owner", `${REPOSITORY}/issues`]) {
    assert.equal(await getGithubStarCount(url), null, url);
  }
  assert.equal(fetch.mock.callCount(), 0);
});

test("returns null when GitHub refuses, answers something unexpected, or cannot be reached", async () => {
  for (const response of [
    new Response("rate limited", { status: 403 }),
    Response.json({ message: "Not Found" }),
    Response.json({ stargazers_count: "66" }),
    new Error("network down"),
  ]) {
    answerWith(response);
    assert.equal(await getGithubStarCount(REPOSITORY), null);
    mock.restoreAll();
  }
});
