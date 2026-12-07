/** Public stats of a Firefox add-on, from Mozilla's add-on API. */
export type AddonStats = { url: string; users: number; rating: number | null; reviews: number };

const API = "https://addons.mozilla.org/api/v5/addons/addon/";
const DAY = 60 * 60 * 24;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Fetched on the server and cached for a day. Returns null when Mozilla is unreachable, so the page never breaks. */
export async function getAddonStats(slug: string): Promise<AddonStats | null> {
  try {
    const res = await fetch(`${API}${slug}/`, { next: { revalidate: DAY }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;
    const data: unknown = await res.json();
    if (!isRecord(data) || typeof data.average_daily_users !== "number" || typeof data.url !== "string") return null;
    const ratings = isRecord(data.ratings) ? data.ratings : {};
    const reviews = typeof ratings.count === "number" ? ratings.count : 0;
    const average = typeof ratings.average === "number" ? ratings.average : null;
    return { url: data.url, users: data.average_daily_users, reviews, rating: reviews > 0 ? average : null };
  } catch {
    return null;
  }
}
