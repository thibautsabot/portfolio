export type FirefoxAddonStats = { url: string; users: number; rating: number | null; reviewCount: number };

const API_URL = "https://addons.mozilla.org/api/v5/addons/addon/";
const ONE_DAY = 60 * 60 * 24;
const TIMEOUT_MS = 5000;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

// Cached for a day. Null when Mozilla can't be reached, so the page never breaks.
export async function getFirefoxAddonStats(slug: string): Promise<FirefoxAddonStats | null> {
  try {
    const response = await fetch(`${API_URL}${slug}/`, {
      next: { revalidate: ONE_DAY },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;

    const addon: unknown = await response.json();
    if (!isObject(addon) || typeof addon.average_daily_users !== "number" || typeof addon.url !== "string") return null;

    const ratings = isObject(addon.ratings) ? addon.ratings : {};
    const reviewCount = typeof ratings.count === "number" ? ratings.count : 0;
    const averageRating = typeof ratings.average === "number" ? ratings.average : null;

    return {
      url: addon.url,
      users: addon.average_daily_users,
      rating: reviewCount > 0 ? averageRating : null,
      reviewCount,
    };
  } catch {
    return null;
  }
}
