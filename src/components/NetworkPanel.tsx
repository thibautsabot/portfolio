"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { nextjsMergedPullRequests, profile } from "@/content";
import { cx, vars } from "@/lib/css";
import styles from "./NetworkPanel.module.css";
import kinds from "./kinds.module.css";

type RequestType = "document" | "font" | "script" | "fetch" | "style" | "wasm" | "image";

type NetworkRequest = {
  fileName: string;
  type: RequestType;
  startInMs: number;
  durationInMs: number;
  description: string;
};

const REQUESTS: NetworkRequest[] = [
  {
    fileName: "thibaut.html",
    type: "document",
    startInMs: 0,
    durationInMs: 110,
    description: `Building for the web since ${profile.buildingSince}, after an ${profile.education.school} master's.`,
  },
  {
    fileName: "fr-en.woff2",
    type: "font",
    startInMs: 120,
    durationInMs: 190,
    description: `${profile.languages.join(" and ")}.`,
  },
  {
    fileName: "react.js",
    type: "script",
    startInMs: 130,
    durationInMs: 300,
    description: "React in TypeScript every day, with a focus on performance. Node.js and React Native before that.",
  },
  {
    fileName: "leboncoin.chunk.js",
    type: "script",
    startInMs: 220,
    durationInMs: 380,
    description: "From frontend developer to leading a web division of 60+ developers, for 30M monthly visitors.",
  },
  {
    fileName: `${profile.current.company.toLowerCase()}.chunk.js`,
    type: "script",
    startInMs: 300,
    durationInMs: 300,
    description: `${profile.role} at ${profile.current.company}, on credit and banking products.`,
  },
  {
    fileName: "next.js.patch",
    type: "fetch",
    startInMs: 420,
    durationInMs: 320,
    description: `${nextjsMergedPullRequests} pull requests merged into Next.js, mostly ESLint rules.`,
  },
  {
    fileName: "perf-budget.css",
    type: "style",
    startInMs: 500,
    durationInMs: 140,
    description: "Performance and bundle budgets checked in CI on every pull request.",
  },
  {
    fileName: "frida-agent.wasm",
    type: "wasm",
    startInMs: 560,
    durationInMs: 520,
    description: "Side quest: inspecting Unity games at runtime with Frida.",
  },
  {
    fileName: "streamdeck.plugin",
    type: "fetch",
    startInMs: 700,
    durationInMs: 260,
    description: "A Stream Deck plugin that runs my smart home, used by others too.",
  },
  { fileName: "portrait.jpg", type: "image", startInMs: 760, durationInMs: 560, description: "Hi, that's me." },
  {
    fileName: "ai-assistants.json",
    type: "fetch",
    startInMs: 900,
    durationInMs: 400,
    description: "Claude, OpenAI and other AI assistants in my daily workflow: pairing, reviews and quick prototypes.",
  },
];

// Milestones and the length of the trace, in ms.
const FIRST_CONTENTFUL_PAINT_IN_MS = 330;
const LARGEST_CONTENTFUL_PAINT_IN_MS = 900;
const LOAD_IN_MS = 1400;
const TRACE_END_IN_MS = 1500;
const RULER_LENGTH_IN_MS = 1500;
const RULER_TICKS_IN_MS = [0, 500, 1000];
const FIRST_REQUEST_WITH_TOOLTIP_ABOVE = 6; // the lower rows would push their tooltip out of the panel

/** Where a row or a marker starts and how long it lasts, in ms: CSS turns these into its animation and its position. */
const timing = (startInMs: number, durationInMs = 0) => vars({ "--start": startInMs, "--dur": durationInMs });

/**
 * The Network panel. The waterfall itself is CSS animation (see .devtools[data-started] in NetworkPanel.module.css), so React
 * does not re-render every frame: an animation-frame loop only writes the two counters straight into the DOM.
 */
export function NetworkPanel() {
  const panelRef = useRef<HTMLDivElement>(null);
  const requestCountRef = useRef<HTMLSpanElement>(null);
  const elapsedTimeRef = useRef<HTMLSpanElement>(null);
  const requestRowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const animationFrameRef = useRef(0);
  const isLoadedRef = useRef(true);
  const [tooltipRequestIndex, setTooltipRequestIndex] = useState<number | null>(null);
  const [focusableRequestIndex, setFocusableRequestIndex] = useState(0); // the one row in the tab order; arrow keys move between rows

  const playTrace = useCallback(() => {
    const panel = panelRef.current;
    const requestCountLabel = requestCountRef.current;
    const elapsedTimeLabel = elapsedTimeRef.current;
    if (!panel || !requestCountLabel || !elapsedTimeLabel) return;
    cancelAnimationFrame(animationFrameRef.current);
    setTooltipRequestIndex(null);

    const showTraceAt = (elapsedInMs: number) => {
      requestCountLabel.textContent = `${REQUESTS.filter((request) => elapsedInMs >= request.startInMs).length} requests`;
      elapsedTimeLabel.textContent = `${Math.round(elapsedInMs)} ms`;
      isLoadedRef.current = elapsedInMs >= LOAD_IN_MS;
      panel.toggleAttribute("data-running", elapsedInMs < TRACE_END_IN_MS);
    };

    panel.removeAttribute("data-started");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showTraceAt(TRACE_END_IN_MS);
      return;
    }
    panel.getBoundingClientRect(); // force a reflow so the CSS animations restart
    panel.setAttribute("data-started", "");

    // Start the clock on the first rendered frame, the same moment the CSS animations start.
    let firstFrameTime: number | null = null;
    showTraceAt(0);
    const advance = (frameTime: number) => {
      firstFrameTime ??= frameTime;
      const elapsedInMs = Math.min(frameTime - firstFrameTime, TRACE_END_IN_MS);
      showTraceAt(elapsedInMs);
      if (elapsedInMs < TRACE_END_IN_MS) animationFrameRef.current = requestAnimationFrame(advance);
    };
    animationFrameRef.current = requestAnimationFrame(advance);
  }, []);

  /** Arrow keys, Home and End move between rows (a listbox has a single tab stop); Escape closes the tooltip. */
  const handleRowKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") return setTooltipRequestIndex(null);
    const lastIndex = REQUESTS.length - 1;
    const targetIndex = {
      ArrowDown: Math.min(focusableRequestIndex + 1, lastIndex),
      ArrowUp: Math.max(focusableRequestIndex - 1, 0),
      Home: 0,
      End: lastIndex,
    }[event.key];
    if (targetIndex === undefined) return;

    event.preventDefault();
    requestRowRefs.current[targetIndex]?.focus();
  };

  useEffect(() => {
    playTrace();
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [playTrace]);

  return (
    <div
      className={styles.devtools}
      ref={panelRef}
      role="group"
      aria-label="Page load trace"
      style={vars({ "--scale": RULER_LENGTH_IN_MS })}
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
          <span className={styles.requestCount} ref={requestCountRef}>
            {REQUESTS.length} requests
          </span>{" "}
          <span className={styles.sep} /> <span ref={elapsedTimeRef}>{TRACE_END_IN_MS} ms</span>
        </span>
      </div>

      <div className={styles.grid}>
        <div className={styles.head}>
          <span className={styles.name}>Name</span>
          <span className={styles.ruler} aria-hidden="true">
            {RULER_TICKS_IN_MS.map((tickInMs) => (
              <span key={tickInMs} style={vars({ "--tick": tickInMs })}>
                {tickInMs} ms
              </span>
            ))}
          </span>
        </div>

        <ul className={styles.rows} role="listbox" aria-label="Requests">
          {REQUESTS.map((request, requestIndex) => (
            <li
              key={request.fileName}
              ref={(row) => {
                requestRowRefs.current[requestIndex] = row;
              }}
              className={styles.row}
              role="option"
              aria-selected={tooltipRequestIndex === requestIndex}
              onKeyDown={handleRowKeyDown}
              style={timing(request.startInMs, request.durationInMs)}
              tabIndex={requestIndex === focusableRequestIndex ? 0 : -1}
              aria-describedby={tooltipRequestIndex === requestIndex ? "dt-tip" : undefined}
              onMouseEnter={() => isLoadedRef.current && setTooltipRequestIndex(requestIndex)}
              onMouseLeave={() => setTooltipRequestIndex(null)}
              onFocus={() => {
                setFocusableRequestIndex(requestIndex);
                setTooltipRequestIndex(requestIndex);
              }}
              onBlur={() => setTooltipRequestIndex(null)}
            >
              <span className={styles.name}>
                <span className={cx(styles.icon, kinds[request.type])} aria-hidden="true" />
                {request.fileName}
              </span>
              <span className={styles.track} aria-hidden="true">
                <span className={cx(styles.bar, kinds[request.type])} />
              </span>
            </li>
          ))}
        </ul>

        {tooltipRequestIndex !== null && (
          <div
            id="dt-tip"
            role="tooltip"
            className={cx(styles.tip, tooltipRequestIndex >= FIRST_REQUEST_WITH_TOOLTIP_ABOVE && styles.above)}
            style={vars({ "--row": tooltipRequestIndex })}
          >
            {REQUESTS[tooltipRequestIndex]?.description}
          </div>
        )}

        <div className={styles.markers} aria-hidden="true">
          <span className={cx(styles.marker, styles.fcp)} style={timing(FIRST_CONTENTFUL_PAINT_IN_MS)}>
            <b>FCP</b>
          </span>
          <span className={cx(styles.marker, styles.lcp)} style={timing(LARGEST_CONTENTFUL_PAINT_IN_MS)}>
            <b>LCP</b>
          </span>
          <span className={cx(styles.marker, styles.load)} style={timing(LOAD_IN_MS)}>
            <b>Load</b>
          </span>
        </div>
      </div>
    </div>
  );
}
