"use client";

import { useEffect, useState } from "react";

type Item = { repo: string; count: number; href: string };

/**
 * One chip per upstream repo, linking to the merged pull requests on GitHub. GitHub's search pages can take a while
 * to answer, and until they do this page just sits there, so the chip you clicked shows that it is on its way.
 */
export default function UpstreamLinks({ items }: { items: Item[] }) {
  const [pending, setPending] = useState<string | null>(null);

  // Coming back through the browser's back button restores this page as it was: clear the pending state.
  useEffect(() => {
    const reset = () => setPending(null);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  return (
    <>
      <ul>
        {items.map((u) => {
          const busy = pending === u.repo;
          return (
            <li key={u.repo}>
              <a
                href={u.href}
                className={busy ? "is-pending" : undefined}
                aria-busy={busy || undefined}
                onClick={(e) => {
                  // Leave modified clicks alone: they open a new tab, and this page stays put.
                  if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) setPending(u.repo);
                }}
              >
                {u.repo}
                {busy ? (
                  <span className="upstream-count">opening GitHub…</span>
                ) : (
                  u.count > 1 && <span className="upstream-count">{u.count} PRs</span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
      <span className="sr-only" role="status">
        {pending ? `Opening the merged pull requests for ${pending} on GitHub…` : ""}
      </span>
    </>
  );
}
