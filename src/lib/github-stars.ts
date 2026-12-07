const REPOSITORIES_API_URL = "https://api.github.com/repos/";
const ONE_DAY_IN_SECONDS = 60 * 60 * 24;
const REQUEST_TIMEOUT_IN_MS = 5000;

/** "https://github.com/owner/name" becomes "owner/name". Returns null for any other URL. */
const repositoryPathOf = (repositoryUrl: string) =>
  /^https:\/\/github\.com\/([^/]+\/[^/]+?)\/?$/.exec(repositoryUrl)?.[1] ?? null;

/**
 * The number of stars of a GitHub repository, fetched on the server and cached for a day. Returns null when GitHub
 * cannot be reached (or rate-limits this server), so the caller can fall back to a value it already knows.
 */
export async function getGithubStarCount(repositoryUrl: string): Promise<number | null> {
  const repositoryPath = repositoryPathOf(repositoryUrl);
  if (!repositoryPath) return null;

  try {
    const response = await fetch(`${REPOSITORIES_API_URL}${repositoryPath}`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: ONE_DAY_IN_SECONDS },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS),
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
