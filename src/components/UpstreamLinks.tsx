"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cx } from "@/lib/css";
import styles from "./UpstreamLinks.module.css";

type UpstreamChip = { name: string; detail?: string; href: string; logo?: string };

// GitHub search takes a while, so show something after the click
export function UpstreamLinks({ chips }: { chips: UpstreamChip[] }) {
  const [pending, setPending] = useState<string | null>(null);

  // bfcache restores the page with the spinner still going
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
      <p>Fixes and contributions I sent to the tools I use every day,</p>
      <ul>
        {chips.map(({ name, detail, href, logo }) => {
          const isOpening = pending === name;
          return (
            <li key={name}>
              <a
                href={href}
                className={cx(isOpening && styles.pending, logo && styles.hasLogo)}
                aria-busy={isOpening || undefined}
                // cmd/ctrl/shift-click opens elsewhere, nothing to wait for
                onClick={(event) => {
                  if (isPlainLeftClick(event)) setPending(name);
                }}
              >
                {logo && !isOpening && (
                  <Image className={styles.logo} src={logo} alt="" width={36} height={36} unoptimized />
                )}
                {name}
                {isOpening ? (
                  <span className={styles.count}>opening GitHub…</span>
                ) : (
                  detail && <span className={styles.count}>{detail}</span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
      <output className="sr-only">{pending ? `Opening ${pending} on GitHub…` : ""}</output>
    </div>
  );
}
