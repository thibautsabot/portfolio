"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { profile, projects } from "@/content";
import type { FirefoxAddonStats } from "@/lib/firefox-addon";
import { ChromeIcon, FirefoxIcon } from "@/components/BrowserIcons";
import { cx, vars } from "@/lib/css";
import styles from "./ProjectsHex.module.css";
import tool from "../toolWindow.module.css";
import kinds from "../kinds.module.css";

/**
 * projects.bin: the real UTF-8 bytes of every project (name NUL kind NUL), shown as a hex editor with a
 * binary template. Each project's bytes are tinted; hovering a byte or a decoded entry highlights both.
 * When it scrolls into view, a parse cursor sweeps the file and each entry decodes as it is reached.
 */

// Projects take these colours in turn (the class names are the request kinds of the Network panel).
const ENTRY_COLOR_KINDS = [kinds.document, kinds.style, kinds.image, kinds.script, kinds.font];
const MORE_ON_GITHUB_LABEL = "And plenty more on GitHub";
const MORE_ON_GITHUB_ENTRY_INDEX = projects.length; // the closing entry comes after the last project
const PARSE_SWEEP_DURATION_IN_MS = 4500; // for the parse cursor to sweep the whole file
const BYTES_PER_ROW = 8;
const VISIBLE_RATIO_TO_START_PARSING = 0.35;

const formatByte = (byte: number) => byte.toString(16).toUpperCase().padStart(2, "0");
const formatRowOffset = (offset: number) => offset.toString(16).toUpperCase().padStart(4, "0");

type ByteRange = { start: number; end: number };
/** A byte of the file, and the entry (project, or the closing one) it belongs to. */
type FileByte = { value: number; entryIndex: number };

/** The file's bytes, which entry (project, or the closing one) each byte belongs to, and each entry's byte range. */
function buildProjectsFile() {
  const encoder = new TextEncoder();
  const bytes: FileByte[] = [];

  const appendEntry = (entryIndex: number, entryBytes: number[]): ByteRange => {
    const start = bytes.length;
    bytes.push(...entryBytes.map((value) => ({ value, entryIndex })));
    return { start, end: bytes.length };
  };

  const entryRanges = projects.map((project, projectIndex) =>
    appendEntry(projectIndex, [...encoder.encode(project.name), 0, ...encoder.encode(project.kind), 0]),
  );
  entryRanges.push(appendEntry(MORE_ON_GITHUB_ENTRY_INDEX, [...encoder.encode(MORE_ON_GITHUB_LABEL), 0]));

  return { bytes, entryRanges };
}

const colorClassOf = (entryIndex: number) =>
  entryIndex === MORE_ON_GITHUB_ENTRY_INDEX ? styles.kMore : ENTRY_COLOR_KINDS[entryIndex % ENTRY_COLOR_KINDS.length];

/** A filled star (the Octicons "star-fill" glyph, as on GitHub). */
function StarIcon() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor">
      <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
    </svg>
  );
}

/** Where an extension is installed from: Firefox (with its live users and rating, when known) and Chrome. */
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
  addonStatsByProject = {},
  starCountByProject = {},
}: {
  addonStatsByProject?: Record<string, FirefoxAddonStats>;
  starCountByProject?: Record<string, number>;
}) {
  const { bytes, entryRanges } = useMemo(() => buildProjectsFile(), []);
  const byteCount = bytes.length;
  const [parseCursor, setParseCursor] = useState(byteCount);
  const [isParsingAnimated, setIsParsingAnimated] = useState(false);
  const [highlightedEntryIndex, setHighlightedEntryIndex] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    setIsParsingAnimated(true);
    setParseCursor(0);

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        visibilityObserver.disconnect();
        const startedAt = performance.now();
        const moveCursor = (now: number) => {
          const progress = Math.min(1, (now - startedAt) / PARSE_SWEEP_DURATION_IN_MS);
          setParseCursor(Math.round(progress * byteCount));
          if (progress < 1) animationFrameRef.current = requestAnimationFrame(moveCursor);
        };
        animationFrameRef.current = requestAnimationFrame(moveCursor);
      },
      { threshold: VISIBLE_RATIO_TO_START_PARSING },
    );
    visibilityObserver.observe(root);
    return () => {
      visibilityObserver.disconnect();
      cancelAnimationFrame(animationFrameRef.current);
    };
  }, [byteCount]);

  const classNameOfByte = ({ value, entryIndex }: FileByte, byteIndex: number) =>
    cx(
      styles.byte,
      colorClassOf(entryIndex),
      value === 0 && styles.nul,
      byteIndex < parseCursor && styles.done,
      byteIndex === parseCursor && styles.head,
      entryIndex === highlightedEntryIndex && styles.hl,
    );

  const isBeingParsed = (entryIndex: number) => {
    const range = entryRanges[entryIndex];
    return isParsingAnimated && range !== undefined && parseCursor >= range.start && parseCursor < range.end;
  };

  const hexDump = (
    <div
      className={styles.dump}
      style={vars({ "--cols": BYTES_PER_ROW })}
      aria-hidden="true"
      onPointerLeave={() => setHighlightedEntryIndex(null)}
    >
      {Array.from({ length: Math.ceil(byteCount / BYTES_PER_ROW) }, (_, rowIndex) => {
        const rowOffset = rowIndex * BYTES_PER_ROW;
        const rowBytes = bytes.slice(rowOffset, rowOffset + BYTES_PER_ROW);
        return (
          <div className={styles.row} key={rowOffset}>
            <span className={styles.offset}>{formatRowOffset(rowOffset)}</span>
            <span className={styles.bytes}>
              {rowBytes.map((byte, column) => (
                <span
                  key={rowOffset + column}
                  className={classNameOfByte(byte, rowOffset + column)}
                  onPointerEnter={() => setHighlightedEntryIndex(byte.entryIndex)}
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

  /** What every entry's list item needs to react to hover and focus. */
  const highlightHandlers = (entryIndex: number) => ({
    onMouseEnter: () => setHighlightedEntryIndex(entryIndex),
    onFocus: () => setHighlightedEntryIndex(entryIndex),
    onBlur: () => setHighlightedEntryIndex(null),
  });

  return (
    <div className={tool.window} ref={rootRef} data-armed={isParsingAnimated || undefined}>
      <div className={tool.bar}>
        <span className={tool.title}>Hex</span>
        <span className={tool.file}>projects.bin</span>
        <span className={tool.stat}>
          {projects.length} picks and the rest, {byteCount} bytes
          {isParsingAnimated && parseCursor < byteCount ? ", parsing…" : ""}
        </span>
      </div>
      <div className={styles.body}>
        <ol className={styles.list} onMouseLeave={() => setHighlightedEntryIndex(null)}>
          {projects.map((project, projectIndex) => (
            <li
              key={project.name}
              className={cx(
                styles.entry,
                colorClassOf(projectIndex),
                isBeingParsed(projectIndex) && styles.parsing,
                highlightedEntryIndex === projectIndex && styles.hl,
              )}
              {...highlightHandlers(projectIndex)}
            >
              <div className={styles.card}>
                <span className={styles.meta}>
                  <span className={styles.kind}>{project.kind}</span>
                  {starCountByProject[project.name] ? (
                    <span className={styles.stars} title={`${starCountByProject[project.name]} stars on GitHub`}>
                      <StarIcon />
                      {starCountByProject[project.name]}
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
                    firefoxStats={addonStatsByProject[project.name]}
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
              isBeingParsed(MORE_ON_GITHUB_ENTRY_INDEX) && styles.parsing,
              highlightedEntryIndex === MORE_ON_GITHUB_ENTRY_INDEX && styles.hl,
            )}
            {...highlightHandlers(MORE_ON_GITHUB_ENTRY_INDEX)}
          >
            <div className={styles.card}>
              <span className={styles.name}>
                <a className={styles.link} href={`${profile.links.github}?tab=repositories`}>
                  {MORE_ON_GITHUB_LABEL}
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
