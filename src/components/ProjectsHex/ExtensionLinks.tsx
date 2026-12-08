import type { FirefoxAddonStats } from "@/lib/firefox-addon";
import { ChromeIcon, FirefoxIcon, StarIcon } from "@/components/Icons";
import styles from "./ProjectsHex.module.css";

export function ExtensionLinks({
  firefoxUrl,
  chromeUrl,
  firefoxStats,
  handlers,
}: {
  firefoxUrl?: string;
  chromeUrl?: string;
  firefoxStats?: FirefoxAddonStats;
  handlers: React.HTMLAttributes<HTMLAnchorElement>;
}) {
  const usersLabel = firefoxStats
    ? `${firefoxStats.users.toLocaleString("en-US")} ${firefoxStats.users === 1 ? "user" : "users"}`
    : null;
  const hasRating = firefoxStats !== undefined && firefoxStats.rating !== null;
  const ratingLabel = firefoxStats?.rating?.toFixed(1);
  const reviewsLabel = firefoxStats
    ? `${firefoxStats.reviewCount} ${firefoxStats.reviewCount === 1 ? "review" : "reviews"}`
    : "";
  const summary = usersLabel ? `${usersLabel}${hasRating ? `, rated ${ratingLabel} from ${reviewsLabel}` : ""}` : null;

  return (
    <span className={styles.addon}>
      {firefoxUrl && (
        <span className={styles.addonGroup}>
          <a className={styles.addonLink} href={firefoxUrl} {...handlers}>
            <FirefoxIcon />
            Firefox<span className="sr-only"> add-on</span>
          </a>
          {summary && (
            <span title={`On Firefox Add-ons: ${summary}`}>
              <span className="sr-only">{summary}</span>
              <span aria-hidden="true" className={styles.addonStats}>
                {usersLabel}
                {hasRating && (
                  <span className={styles.addonRating}>
                    <StarIcon />
                    {ratingLabel} ({firefoxStats?.reviewCount})
                  </span>
                )}
              </span>
            </span>
          )}
        </span>
      )}
      {chromeUrl && (
        <a className={styles.addonLink} href={chromeUrl} {...handlers}>
          <ChromeIcon />
          Chrome<span className="sr-only"> extension</span>
        </a>
      )}
    </span>
  );
}
