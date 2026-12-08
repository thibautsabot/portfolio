"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { profile, projects } from "@/content";
import type { FirefoxAddonStats } from "@/lib/firefox-addon";
import { ChromeIcon, FirefoxIcon } from "@/components/BrowserIcons";
import { cx, vars } from "@/lib/css";
import styles from "./ProjectsHex.module.css";
import tool from "../toolWindow.module.css";

// projects.bin: the real UTF-8 bytes of every project (name NUL kind NUL), shown as a hex editor with a binary
// template.

// Projects take the Network panel's request colours in turn.
const ENTRY_COLORS = ["--k-document", "--k-style", "--k-image", "--k-script", "--k-font"];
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

const colorOf = (entryIndex: number) =>
  `var(${entryIndex === MORE_INDEX ? "--m-lcp" : ENTRY_COLORS[entryIndex % ENTRY_COLORS.length]})`;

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

export function ProjectsHex({
  addonStats = {},
  stars = {},
}: {
  addonStats?: Record<string, FirefoxAddonStats>;
  stars?: Record<string, number>;
}) {
  const { bytes, ranges } = useMemo(() => buildProjectsFile(), []);
  const byteCount = bytes.length;
  // "armed" waits for the hex dump to scroll into view, "parsing" plays the sweep, "done" is the finished file.
  const [phase, setPhase] = useState<"armed" | "parsing" | "done">("done");
  const [highlighted, setHighlighted] = useState<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    setPhase("armed");

    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        setPhase("parsing");
        timer = window.setTimeout(() => setPhase("done"), PARSE_MS);
      },
      { threshold: PARSE_THRESHOLD },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const byteClass = ({ value, entryIndex }: FileByte) =>
    cx(styles.byte, value === 0 && styles.nul, entryIndex === highlighted && styles.hl);

  // An entry's colour, and where its bytes start and how many there are: the stylesheet marks the entry while the
  // sweep is on them.
  const entryVars = (entryIndex: number) => {
    const range = ranges[entryIndex];
    return vars({
      "--k": colorOf(entryIndex),
      ...(range && { "--first": range.start, "--length": range.end - range.start }),
    });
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
                  className={byteClass(byte)}
                  style={vars({ "--i": rowOffset + column, "--k": colorOf(byte.entryIndex) })}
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
    onMouseLeave: () => setHighlighted(null),
    onFocus: () => setHighlighted(entryIndex),
    onBlur: () => setHighlighted(null),
  });

  return (
    <div
      className={tool.window}
      ref={rootRef}
      data-armed={phase !== "done" || undefined}
      data-started={phase === "parsing" || undefined}
      style={vars({ "--step": PARSE_MS / byteCount })}
    >
      <div className={tool.bar}>
        <span className={tool.title}>Hex</span>
        <span className={tool.file}>projects.bin</span>
        <span className={tool.stat}>
          {projects.length} picks and the rest, {byteCount} bytes
          {phase !== "done" ? ", parsing…" : ""}
        </span>
      </div>
      <div className={styles.body}>
        <ol className={styles.list}>
          {projects.map((project, projectIndex) => (
            <li
              key={project.name}
              className={cx(styles.entry, highlighted === projectIndex && styles.hl)}
              style={entryVars(projectIndex)}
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
                  <a className={styles.link} href={project.url} {...highlightHandlers(projectIndex)}>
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
                    handlers={highlightHandlers(projectIndex)}
                  />
                )}
              </div>
            </li>
          ))}
          <li
            className={cx(styles.entry, styles.more, highlighted === MORE_INDEX && styles.hl)}
            style={entryVars(MORE_INDEX)}
          >
            <div className={styles.card}>
              <span className={styles.name}>
                <a
                  className={styles.link}
                  href={`${profile.links.github}?tab=repositories`}
                  {...highlightHandlers(MORE_INDEX)}
                >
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
