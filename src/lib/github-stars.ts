import { fetchJson, isObject } from "./fetch-json.ts";

const GITHUB_URL = "https://github.com/";
const API_URL = "https://api.github.com/repos/";

export async function getGithubStarCount(url: string): Promise<number | null> {
  const repository = await fetchJson(`${API_URL}${url.slice(GITHUB_URL.length)}`, {
    Accept: "application/vnd.github+json",
  });
  return isObject(repository) && typeof repository.stargazers_count === "number" ? repository.stargazers_count : null;
}
