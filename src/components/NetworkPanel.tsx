"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { nextjsMergedPullRequests, profile } from "@/content";
import { cx, vars } from "@/lib/css";
import styles from "./NetworkPanel.module.css";
import kinds from "./kinds.module.css";

type RequestType = "document" | "font" | "script" | "fetch" | "style" | "wasm" | "image";

type NetworkRequest = {
  file: string;
  type: RequestType;
  start: number;
  duration: number;
  detail: string;
};

const REQUESTS: NetworkRequest[] = [
  {
    file: "thibaut.html",
    type: "document",
    start: 0,
    duration: 110,
    detail: `Building for the web since ${profile.buildingSince}, alongside an ${profile.education.school} master's.`,
  },
  {
    file: "fr-en.woff2",
    type: "font",
    start: 120,
    duration: 190,
    detail: `${profile.languages.join(" and ")}.`,
  },
  {
    file: "react.js",
    type: "script",
    start: 130,
    duration: 300,
    detail: "React in TypeScript every day, with a focus on performance. Node.js and React Native before that.",
  },
  {
    file: "leboncoin.chunk.js",
    type: "script",
    start: 220,
    duration: 380,
    detail: "From frontend developer to leading a web division of 60+ developers, for 30M monthly visitors.",
  },
  {
    file: `${profile.current.company.toLowerCase()}.chunk.js`,
    type: "script",
    start: 300,
    duration: 300,
    detail: `${profile.role} at ${profile.current.company}, on credit and banking products.`,
  },
  {
    file: "next.js.patch",
    type: "fetch",
    start: 420,
    duration: 320,
    detail: `${nextjsMergedPullRequests} pull requests merged into Next.js, mostly ESLint rules.`,
  },
  {
    file: "perf-budget.css",
    type: "style",
    start: 500,
    duration: 140,
    detail: "Performance and bundle budgets checked in CI on every pull request.",
  },
  {
    file: "frida-agent.wasm",
    type: "wasm",
    start: 560,
    duration: 520,
    detail: "Side quest: inspecting Unity games at runtime with Frida.",
  },
  {
    file: "streamdeck.plugin",
    type: "fetch",
    start: 700,
    duration: 260,
    detail: "A Stream Deck plugin that runs my smart home, used by others too.",
  },
  { file: "portrait.jpg", type: "image", start: 760, duration: 560, detail: "Hi, that's me." },
  {
    file: "ai-assistants.json",
    type: "fetch",
    start: 900,
    duration: 400,
    detail: "Claude, OpenAI and other AI assistants in my daily workflow: pairing, reviews and quick prototypes.",
  },
];

const FCP_MS = 330;
const LCP_MS = 900;
const LOAD_MS = 1400;
const END_MS = 1500;
const RULER_MS = 1500;
const RULER_TICKS = [0, 500, 1000];
const TIP_ABOVE_FROM = 6; // the lower rows would push their tooltip out of the panel

const timing = (start: number, duration = 0) => vars({ "--start": start, "--dur": duration });

// The waterfall is CSS animation, so React doesn't re-render every frame: an animation-frame loop only writes
// the two counters straight into the DOM.
export function NetworkPanel() {
  const panelRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const frameRef = useRef(0);
  const loadedRef = useRef(true);
  const [tip, setTip] = useState<number | null>(null);
  const [tabStop, setTabStop] = useState(0); // roving tabindex: the one row in the tab order

  const playTrace = useCallback(() => {
    const panel = panelRef.current;
    const countLabel = countRef.current;
    const timeLabel = timeRef.current;
    if (!panel || !countLabel || !timeLabel) return;
    cancelAnimationFrame(frameRef.current);
    setTip(null);

    const showTraceAt = (elapsed: number) => {
      countLabel.textContent = `${REQUESTS.filter((request) => elapsed >= request.start).length} requests`;
      timeLabel.textContent = `${Math.round(elapsed)} ms`;
      loadedRef.current = elapsed >= LOAD_MS;
      panel.toggleAttribute("data-running", elapsed < END_MS);
    };

    panel.removeAttribute("data-started");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showTraceAt(END_MS);
      return;
    }
    panel.getBoundingClientRect(); // force a reflow so the CSS animations restart
    panel.setAttribute("data-started", "");

    // Start the clock on the first rendered frame, the same moment the CSS animations start.
    let firstFrameTime: number | null = null;
    showTraceAt(0);
    const advance = (frameTime: number) => {
      firstFrameTime ??= frameTime;
      const elapsed = Math.min(frameTime - firstFrameTime, END_MS);
      showTraceAt(elapsed);
      if (elapsed < END_MS) frameRef.current = requestAnimationFrame(advance);
    };
    frameRef.current = requestAnimationFrame(advance);
  }, []);

  const handleRowKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") return setTip(null);
    const lastIndex = REQUESTS.length - 1;
    const targetIndex = {
      ArrowDown: Math.min(tabStop + 1, lastIndex),
      ArrowUp: Math.max(tabStop - 1, 0),
      Home: 0,
      End: lastIndex,
    }[event.key];
    if (targetIndex === undefined) return;

    event.preventDefault();
    rowRefs.current[targetIndex]?.focus();
  };

  useEffect(() => {
    playTrace();
    return () => cancelAnimationFrame(frameRef.current);
  }, [playTrace]);

  return (
    <div
      className={styles.devtools}
      ref={panelRef}
      role="group"
      aria-label="Page load trace"
      style={vars({ "--scale": RULER_MS })}
    >
      <div className={styles.toolbar}>
        <span className={styles.rec} aria-hidden="true" />
        <span className={styles.title}>Network</span>
        <button type="button" className={styles.reload} onClick={playTrace}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path
              d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Reload
        </button>
        <span className={styles.stat}>
          <span className={styles.requestCount} ref={countRef}>
            {REQUESTS.length} requests
          </span>{" "}
          <span className={styles.sep} /> <span ref={timeRef}>{END_MS} ms</span>
        </span>
      </div>

      <div className={styles.grid}>
        <div className={styles.head}>
          <span className={styles.name}>Name</span>
          <span className={styles.ruler} aria-hidden="true">
            {RULER_TICKS.map((tick) => (
              <span key={tick} style={vars({ "--tick": tick })}>
                {tick} ms
              </span>
            ))}
          </span>
        </div>

        <ul className={styles.rows} aria-label="Requests">
          {REQUESTS.map((request, index) => (
            <li key={request.file} className={styles.row} style={timing(request.start, request.duration)}>
              {/* A click or a tap shows the detail too: touch screens have no hover, and Safari does not focus a
                  button on click, so the button is focused by hand for blur to close the detail again. */}
              <button
                type="button"
                ref={(button) => {
                  rowRefs.current[index] = button;
                }}
                className={styles.rowButton}
                tabIndex={index === tabStop ? 0 : -1}
                aria-describedby={tip === index ? "dt-tip" : undefined}
                onKeyDown={handleRowKeyDown}
                onClick={(event) => {
                  event.currentTarget.focus();
                  setTip(index);
                }}
                onMouseEnter={() => loadedRef.current && setTip(index)}
                onMouseLeave={() => setTip(null)}
                onFocus={() => {
                  setTabStop(index);
                  setTip(index);
                }}
                onBlur={() => setTip(null)}
              >
                <span className={styles.name}>
                  <span className={cx(styles.icon, kinds[request.type])} aria-hidden="true" />
                  <span className={styles.file}>{request.file}</span>
                </span>
                <span className={styles.track} aria-hidden="true">
                  <span className={cx(styles.bar, kinds[request.type])} />
                </span>
              </button>
            </li>
          ))}
        </ul>

        {tip !== null && (
          <div
            id="dt-tip"
            role="tooltip"
            className={cx(styles.tip, tip >= TIP_ABOVE_FROM && styles.above)}
            style={vars({ "--row": tip })}
          >
            {REQUESTS[tip]?.detail}
          </div>
        )}

        <div className={styles.markers} aria-hidden="true">
          <span className={cx(styles.marker, styles.fcp)} style={timing(FCP_MS)}>
            <b>FCP</b>
          </span>
          <span className={cx(styles.marker, styles.lcp)} style={timing(LCP_MS)}>
            <b>LCP</b>
          </span>
          <span className={cx(styles.marker, styles.load)} style={timing(LOAD_MS)}>
            <b>Load</b>
          </span>
        </div>
      </div>
    </div>
  );
}
