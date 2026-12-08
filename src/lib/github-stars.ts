const API_URL = "https://api.github.com/repos/";
const ONE_DAY = 60 * 60 * 24;
const TIMEOUT_MS = 5000;

/** "https://github.com/owner/name" becomes "owner/name". Returns null for any other URL. */
const repoPath = (url: string) => /^https:\/\/github\.com\/([^/]+\/[^/]+?)\/?$/.exec(url)?.[1] ?? null;

// Cached for a day. Null when GitHub can't be reached or rate-limits this server, so the caller can fall back
// to the count it already knows.
export async function getGithubStarCount(url: string): Promise<number | null> {
  const path = repoPath(url);
  if (!path) return null;

  try {
    const response = await fetch(`${API_URL}${path}`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: ONE_DAY },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;

    const repository: unknown = await response.json();
    const starCount =
      typeof repository === "object" && repository !== null && "stargazers_count" in repository
        ? repository.stargazers_count
        : null;
    return typeof starCount === "number" ? starCount : null;
  } catch {
    return null;
  }
}
