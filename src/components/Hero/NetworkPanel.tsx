"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ReloadIcon } from "@/components/Icons";
import { profile } from "@/content";
import { cx, vars } from "@/lib/css";
import styles from "./NetworkPanel.module.css";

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
    detail: "From frontend developer to leading a web division of 60+ developers, serving 30M monthly visitors.",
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
    detail: `Answered hundreds of conversations on the Next.js repository, merging some PRs along the way.`,
  },
  {
    file: "perf-budget.css",
    type: "style",
    start: 500,
    duration: 140,
    detail: "Nerding out on performance and bundle budgets.",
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
    detail: "A Stream Deck plugin that runs my smart home, used by 5,000+ people.",
  },
  { file: "portrait.jpg", type: "image", start: 760, duration: 560, detail: "Hi, that's me." },
  {
    file: "ai-assistants.json",
    type: "fetch",
    start: 900,
    duration: 400,
    detail:
      "Claude, OpenAI and other AI assistants in my daily workflow. Creating skills, MCP servers, factories and more.",
  },
];

const FCP_MS = 330;
const LCP_MS = 900;
const LOAD_MS = Math.max(...REQUESTS.map((request) => request.start + request.duration)); // load fires when the last one is done
const END_MS = LOAD_MS + 100; // the trace ends here, and the ruler scale with it
const RULER_TICKS = [0, 500, 1000];

const timing = (start: number, duration = 0) => vars({ "--start": start, "--dur": duration });

export function NetworkPanel() {
  const panelRef = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const frameRef = useRef(0);
  const loadedRef = useRef(true);
  const tipRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<number | null>(null);
  const [tabStop, setTabStop] = useState(0);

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

    // same frame the CSS animations start on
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

  // Escape closes the detail wherever the focus is, as it can be open from hovering alone
  useEffect(() => {
    if (tip === null) return undefined;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTip(null);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [tip]);

  useEffect(() => {
    playTrace();
    return () => cancelAnimationFrame(frameRef.current);
  }, [playTrace]);

  return (
    <figure
      className={styles.devtools}
      ref={panelRef}
      aria-label="Simulated page load trace"
      style={vars({ "--scale": END_MS })}
    >
      <div className={styles.toolbar}>
        <span className={styles.rec} aria-hidden="true" />
        <span className={styles.title}>Network</span>
        <button type="button" className={styles.reload} onClick={playTrace}>
          <ReloadIcon />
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
            <li
              key={request.file}
              className={styles.row}
              style={vars({
                "--start": request.start,
                "--dur": request.duration,
                "--accent": `var(--request-${request.type})`,
              })}
            >
              {/* Safari doesn't focus buttons on click, and without focus blur never closes the detail */}
              <button
                type="button"
                ref={(button) => {
                  rowRefs.current[index] = button;
                }}
                className={styles.rowButton}
                tabIndex={index === tabStop ? 0 : -1}
                aria-describedby={tip === index ? "devtools-tip" : undefined}
                onKeyDown={handleRowKeyDown}
                onClick={(event) => {
                  event.currentTarget.focus();
                  setTip(index);
                }}
                onMouseEnter={() => loadedRef.current && setTip(index)}
                onMouseLeave={(event) => {
                  const goesToTip =
                    event.relatedTarget instanceof Node && tipRef.current?.contains(event.relatedTarget);
                  if (!goesToTip) setTip(null);
                }}
                onFocus={() => {
                  setTabStop(index);
                  setTip(index);
                }}
                onBlur={() => setTip(null)}
              >
                <span className={styles.name}>{request.file}</span>
                <span className={styles.track} aria-hidden="true">
                  <span className={styles.bar} />
                </span>
              </button>
            </li>
          ))}
        </ul>

        {tip !== null && (
          <div
            role="presentation"
            className={styles.tipArea}
            onMouseLeave={() => setTip(null)}
            onMouseDown={(event) => event.preventDefault()} // a click on the detail must not blur the row, which closes it
          >
            <div id="devtools-tip" ref={tipRef} role="tooltip" className={styles.tip} style={vars({ "--row": tip })}>
              {REQUESTS[tip]?.detail}
            </div>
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
    </figure>
  );
}
