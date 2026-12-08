import { fetchJson, isObject } from "./fetch-json.ts";

const API_URL = "https://api.github.com/repos/";

/** "https://github.com/owner/name" becomes "owner/name". Returns null for any other URL. */
const repoPath = (url: string) => /^https:\/\/github\.com\/([^/]+\/[^/]+?)\/?$/.exec(url)?.[1] ?? null;

// Null when GitHub can't be reached or rate-limits this server, so the caller can fall back to the count it
// already knows.
export async function getGithubStarCount(url: string): Promise<number | null> {
  const path = repoPath(url);
  if (!path) return null;

  const repository = await fetchJson(`${API_URL}${path}`, { Accept: "application/vnd.github+json" });
  return isObject(repository) && typeof repository.stargazers_count === "number" ? repository.stargazers_count : null;
}
