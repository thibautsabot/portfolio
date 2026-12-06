import { fetchJson, isObject } from "./fetch-json.ts";

export type FirefoxAddonStats = { users: number; rating: number | null; reviewCount: number };

const API_URL = "https://addons.mozilla.org/api/v5/addons/addon/";

export async function getFirefoxAddonStats(slug: string): Promise<FirefoxAddonStats | null> {
  const addon = await fetchJson(`${API_URL}${slug}/`);
  if (!isObject(addon) || typeof addon.average_daily_users !== "number") return null;

  const ratings = isObject(addon.ratings) ? addon.ratings : {};
  const reviewCount = typeof ratings.count === "number" ? ratings.count : 0;
  const averageRating = typeof ratings.average === "number" ? ratings.average : null;

  return { users: addon.average_daily_users, rating: reviewCount > 0 ? averageRating : null, reviewCount };
}
