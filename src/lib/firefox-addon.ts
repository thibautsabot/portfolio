/** Public stats of a Firefox add-on, from Mozilla's add-on API. */
export type FirefoxAddonStats = { url: string; users: number; rating: number | null; reviewCount: number };

const ADDONS_API_URL = "https://addons.mozilla.org/api/v5/addons/addon/";
const ONE_DAY_IN_SECONDS = 60 * 60 * 24;
const REQUEST_TIMEOUT_IN_MS = 5000;

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** Fetched on the server and cached for a day. Returns null when Mozilla is unreachable, so the page never breaks. */
export async function getFirefoxAddonStats(addonSlug: string): Promise<FirefoxAddonStats | null> {
  try {
    const response = await fetch(`${ADDONS_API_URL}${addonSlug}/`, {
      next: { revalidate: ONE_DAY_IN_SECONDS },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS),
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
