"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { profile, projects } from "@/content";
import type { FirefoxAddonStats } from "@/lib/firefox-addon";
import { ChromeIcon, FirefoxIcon } from "@/components/BrowserIcons";
import { cx, vars } from "@/lib/css";
import styles from "./ProjectsHex.module.css";
import tool from "../toolWindow.module.css";
import kinds from "../kinds.module.css";

// projects.bin: the real UTF-8 bytes of every project (name NUL kind NUL), shown as a hex editor with a binary
// template.

// Projects take the Network panel's request colours in turn.
const ENTRY_COLORS = [kinds.document, kinds.style, kinds.image, kinds.script, kinds.font];
const MORE_LABEL = "And plenty more on GitHub";
const MORE_INDEX = projects.length; // the closing entry comes after the last project
const PARSE_MS = 4500;
const BYTES_PER_ROW = 8;
const PARSE_THRESHOLD = 0.35;

const formatByte = (byte: number) => byte.toString(16).toUpperCase().padStart(2, "0");
const formatOffset = (offset: number) => offset.toString(16).toUpperCase().padStart(4, "0");

type ByteRange = { start: number; end: number };
type FileByte = { value: number; entryIndex: number };

function buildProjectsFile() {
  const encoder = new TextEncoder();
  const bytes: FileByte[] = [];

  const appendEntry = (entryIndex: number, entryBytes: number[]): ByteRange => {
    const start = bytes.length;
    bytes.push(...entryBytes.map((value) => ({ value, entryIndex })));
    return { start, end: bytes.length };
  };

  const ranges = projects.map((project, projectIndex) =>
    appendEntry(projectIndex, [...encoder.encode(project.name), 0, ...encoder.encode(project.kind), 0]),
  );
  ranges.push(appendEntry(MORE_INDEX, [...encoder.encode(MORE_LABEL), 0]));

  return { bytes, ranges };
}

const colorClass = (entryIndex: number) =>
  entryIndex === MORE_INDEX ? styles.kMore : ENTRY_COLORS[entryIndex % ENTRY_COLORS.length];

// Octicons star-fill, as on GitHub
function StarIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor">
      <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
    </svg>
  );
}

function ExtensionLinks({
  firefoxUrl,
  chromeUrl,
  firefoxStats,
}: {
  firefoxUrl?: string;
  chromeUrl?: string;
  firefoxStats?: FirefoxAddonStats;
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
          <a className={styles.addonLink} href={firefoxUrl}>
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
        <a className={styles.addonLink} href={chromeUrl}>
          <ChromeIcon />
          Chrome<span className="sr-only"> extension</span>
        </a>
      )}
    </span>
  );
}

export function ProjectsHex({
  addonStats = {},
  stars = {},
}: {
  addonStats?: Record<string, FirefoxAddonStats>;
  stars?: Record<string, number>;
}) {
  const { bytes, ranges } = useMemo(() => buildProjectsFile(), []);
  const byteCount = bytes.length;
  const [cursor, setCursor] = useState(byteCount);
  const [isAnimated, setIsAnimated] = useState(false);
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    setIsAnimated(true);
    setCursor(0);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        const startedAt = performance.now();
        const moveCursor = (now: number) => {
          const progress = Math.min(1, (now - startedAt) / PARSE_MS);
          setCursor(Math.round(progress * byteCount));
          if (progress < 1) frameRef.current = requestAnimationFrame(moveCursor);
        };
        frameRef.current = requestAnimationFrame(moveCursor);
      },
      { threshold: PARSE_THRESHOLD },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameRef.current);
    };
  }, [byteCount]);

  const byteClass = ({ value, entryIndex }: FileByte, byteIndex: number) =>
    cx(
      styles.byte,
      colorClass(entryIndex),
      value === 0 && styles.nul,
      byteIndex < cursor && styles.done,
      byteIndex === cursor && styles.head,
      entryIndex === highlighted && styles.hl,
    );

  const isParsing = (entryIndex: number) => {
    const range = ranges[entryIndex];
    return isAnimated && range !== undefined && cursor >= range.start && cursor < range.end;
  };

  const hexDump = (
    <div
      className={styles.dump}
      style={vars({ "--cols": BYTES_PER_ROW })}
      aria-hidden="true"
      onPointerLeave={() => setHighlighted(null)}
    >
      {Array.from({ length: Math.ceil(byteCount / BYTES_PER_ROW) }, (_, rowIndex) => {
        const rowOffset = rowIndex * BYTES_PER_ROW;
        const rowBytes = bytes.slice(rowOffset, rowOffset + BYTES_PER_ROW);
        return (
          <div className={styles.row} key={rowOffset}>
            <span className={styles.offset}>{formatOffset(rowOffset)}</span>
            <span className={styles.bytes}>
              {rowBytes.map((byte, column) => (
                <span
                  key={rowOffset + column}
                  className={byteClass(byte, rowOffset + column)}
                  onPointerEnter={() => setHighlighted(byte.entryIndex)}
                >
                  {formatByte(byte.value)}
                </span>
              ))}
              {Array.from({ length: BYTES_PER_ROW - rowBytes.length }, (_unused, column) => (
                <span key={rowOffset + rowBytes.length + column} />
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );

  const highlightHandlers = (entryIndex: number) => ({
    onMouseEnter: () => setHighlighted(entryIndex),
    onFocus: () => setHighlighted(entryIndex),
    onBlur: () => setHighlighted(null),
  });

  return (
    <div className={tool.window} ref={rootRef} data-armed={isAnimated || undefined}>
      <div className={tool.bar}>
        <span className={tool.title}>Hex</span>
        <span className={tool.file}>projects.bin</span>
        <span className={tool.stat}>
          {projects.length} picks and the rest, {byteCount} bytes
          {isAnimated && cursor < byteCount ? ", parsing…" : ""}
        </span>
      </div>
      <div className={styles.body}>
        <ol className={styles.list} onMouseLeave={() => setHighlighted(null)}>
          {projects.map((project, projectIndex) => (
            <li
              key={project.name}
              className={cx(
                styles.entry,
                colorClass(projectIndex),
                isParsing(projectIndex) && styles.parsing,
                highlighted === projectIndex && styles.hl,
              )}
              {...highlightHandlers(projectIndex)}
            >
              <div className={styles.card}>
                <span className={styles.meta}>
                  <span className={styles.kind}>{project.kind}</span>
                  {stars[project.name] ? (
                    <span className={styles.stars} title={`${stars[project.name]} stars on GitHub`}>
                      <StarIcon />
                      {stars[project.name]}
                      <span className="sr-only"> stars on GitHub</span>
                    </span>
                  ) : null}
                </span>
                <span className={styles.name}>
                  <a className={styles.link} href={project.url}>
                    {project.name}
                  </a>
                </span>
                <span className={styles.blurb}>{project.blurb}</span>
                <span className={styles.stack}>{project.stack.join(", ")}</span>
                {(project.firefoxAddon || project.chromeExtension) && (
                  <ExtensionLinks
                    firefoxUrl={
                      project.firefoxAddon && `https://addons.mozilla.org/en-US/firefox/addon/${project.firefoxAddon}/`
                    }
                    chromeUrl={project.chromeExtension}
                    firefoxStats={addonStats[project.name]}
                  />
                )}
              </div>
            </li>
          ))}
          <li
            className={cx(
              styles.entry,
              styles.more,
              styles.kMore,
              isParsing(MORE_INDEX) && styles.parsing,
              highlighted === MORE_INDEX && styles.hl,
            )}
            {...highlightHandlers(MORE_INDEX)}
          >
            <div className={styles.card}>
              <span className={styles.name}>
                <a className={styles.link} href={`${profile.links.github}?tab=repositories`}>
                  {MORE_LABEL}
                </a>
              </span>
              <span className={styles.blurb}>
                Tools, experiments, Stream Deck plugins and reverse engineering notes.
              </span>
            </div>
          </li>
        </ol>
        <div className={styles.dumpWrap} aria-hidden="true">
          {hexDump}
          <p className={styles.legend}>Hover a byte to find its project.</p>
        </div>
      </div>
    </div>
  );
}
