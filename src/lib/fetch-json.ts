const ONE_DAY = 60 * 60 * 24;
const TIMEOUT_MS = 5000;

// Live numbers for the home page. Server-side, cached a day. Any failure (network, timeout, non-2xx) gives null,
// so a flaky API can't take the page down.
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
