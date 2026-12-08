const ONE_DAY = 60 * 60 * 24;
const TIMEOUT_MS = 5000;

// For the live numbers on the home page: fetched on the server, cached for a day. Null when the service can't be
// reached, times out or answers with an error, so the page never breaks because of it.
export async function fetchJson(url: string, headers?: HeadersInit): Promise<unknown> {
  try {
    const response = await fetch(url, {
      headers,
      next: { revalidate: ONE_DAY },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}

export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;
