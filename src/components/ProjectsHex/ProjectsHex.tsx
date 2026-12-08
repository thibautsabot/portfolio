"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { profile, projects } from "@/content";
import type { FirefoxAddonStats } from "@/lib/firefox-addon";
import { StarIcon } from "@/components/Icons";
import { cx, vars } from "@/lib/css";
import styles from "./ProjectsHex.module.css";
import tool from "@/components/toolWindow.module.css";
import { ExtensionLinks } from "./ExtensionLinks";
import { HexDump } from "./HexDump";
import { buildProjectsFile } from "./projectsFile";

// projects.bin: the real UTF-8 bytes of every project (name NUL kind NUL), shown as a hex editor with a binary
// template.

const ENTRY_COLORS = ["--request-document", "--request-style", "--request-image", "--request-script", "--request-font"];
const MORE_LABEL = "And plenty more on GitHub";
const MORE_INDEX = projects.length;
const PARSE_MS = 4500;
const PARSE_THRESHOLD = 0.35;

const colorOf = (entryIndex: number) =>
  `var(${entryIndex === MORE_INDEX ? "--request-fetch" : ENTRY_COLORS[entryIndex % ENTRY_COLORS.length]})`;

export function ProjectsHex({
  addonStats = {},
  stars = {},
}: {
  addonStats?: Record<string, FirefoxAddonStats>;
  stars?: Record<string, number>;
}) {
  const { bytes, ranges } = useMemo(() => buildProjectsFile(projects, MORE_LABEL), []);
  const byteCount = bytes.length;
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

  const entryVars = (entryIndex: number) => {
    const range = ranges[entryIndex];
    return vars({
      "--accent": colorOf(entryIndex),
      ...(range && { "--first": range.start, "--length": range.end - range.start }),
    });
  };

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
          {projects.length + 1} entry points, {byteCount} bytes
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
          <HexDump bytes={bytes} highlighted={highlighted} colorOf={colorOf} onHighlight={setHighlighted} />
          <p className={styles.legend}>Hover a byte to find its project.</p>
        </div>
      </div>
    </div>
  );
}
