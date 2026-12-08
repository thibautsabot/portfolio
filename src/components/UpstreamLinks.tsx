"use client";

import { useEffect, useState } from "react";
import styles from "./UpstreamLinks.module.css";

type UpstreamChip = { repo: string; count: number; href: string };

// GitHub search is slow to load. Without a spinner the click looks like it did nothing.
export function UpstreamLinks({ chips }: { chips: UpstreamChip[] }) {
  const [pending, setPending] = useState<string | null>(null);

  // bfcache brings the page back with the spinner still going.
  useEffect(() => {
    const clearOpeningRepo = () => setPending(null);
    window.addEventListener("pageshow", clearOpeningRepo);
    return () => window.removeEventListener("pageshow", clearOpeningRepo);
  }, []);

  const isPlainLeftClick = (event: React.MouseEvent) =>
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

  return (
    <div className={styles.upstream}>
      <h3>Merged upstream</h3>
      <p>Fixes I sent to the tools I use every day.</p>
      <ul>
        {chips.map(({ repo, count, href }) => {
          const isOpening = pending === repo;
          return (
            <li key={repo}>
              <a
                href={href}
                className={isOpening ? styles.pending : undefined}
                aria-busy={isOpening || undefined}
                // cmd/ctrl/shift-click opens elsewhere, nothing to wait for
                onClick={(event) => {
                  if (isPlainLeftClick(event)) setPending(repo);
                }}
              >
                {repo}
                {isOpening ? (
                  <span className={styles.count}>opening GitHub…</span>
                ) : (
                  count > 1 && <span className={styles.count}>{count} PRs</span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
      <output className="sr-only">{pending ? `Opening the merged pull requests for ${pending} on GitHub…` : ""}</output>
    </div>
  );
}
