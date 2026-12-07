"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { profile, nextjsPrCount } from "@/content";
import type { CSSVars } from "@/lib/css";

type Kind = "document" | "font" | "script" | "fetch" | "style" | "wasm" | "image";

type Row = { file: string; kind: Kind; start: number; dur: number; size: string; detail: string };

const ROWS: Row[] = [
  { file: "thibaut.html", kind: "document", start: 0, dur: 110, size: "2013", detail: "Building for the web since 2013, after an Epitech master's." },
  { file: "fr-en.woff2", kind: "font", start: 120, dur: 190, size: "FR, EN", detail: "French (native) and English (full professional)." },
  { file: "react.js", kind: "script", start: 130, dur: 300, size: "daily", detail: "React in TypeScript every day, with a focus on performance. Node.js and React Native before that." },
  { file: "leboncoin.chunk.js", kind: "script", start: 220, dur: 380, size: "8 years", detail: "From frontend developer to leading a web division of 60+ developers, for 30M monthly visitors." },
  { file: `${profile.current.company.toLowerCase()}.chunk.js`, kind: "script", start: 300, dur: 300, size: "current", detail: `${profile.role} at ${profile.current.company}, on credit and banking products.` },
  { file: "next.js.patch", kind: "fetch", start: 420, dur: 320, size: `${nextjsPrCount} PRs`, detail: `${nextjsPrCount} pull requests merged into Next.js, mostly ESLint rules.` },
  { file: "perf-budget.css", kind: "style", start: 500, dur: 140, size: "every PR", detail: "Performance and bundle budgets checked in CI on every pull request." },
  { file: "frida-agent.wasm", kind: "wasm", start: 560, dur: 520, size: "IL2CPP", detail: "Side quest: inspecting Unity games at runtime with Frida." },
  { file: "streamdeck.plugin", kind: "fetch", start: 700, dur: 260, size: "66 ★", detail: "A Stream Deck plugin that runs my smart home, used by others too." },
  { file: "portrait.jpg", kind: "image", start: 760, dur: 560, size: "640×640", detail: "Hi, that's me." },
  { file: "ai-assistants.json", kind: "fetch", start: 900, dur: 400, size: "daily", detail: "Claude, OpenAI and other AI assistants in my daily workflow: pairing, reviews and quick prototypes." },
];

const ROW_H = 26;
const HEAD_H = 28;

const FCP = 330;
const LCP = 900;
const LOAD = 1400;
const END = 1500;
const SCALE = 1500; // ms shown on the ruler
const TICKS = [0, 500, 1000];

const pct = (ms: number) => `${(ms / SCALE) * 100}%`;
const at = (ms: number, dur = 0): CSSVars => ({ "--s": `${ms}ms`, "--d": `${dur}ms` });

/**
 * The Network panel. The waterfall itself is CSS animation (see .devtools[data-started] in globals.css), so React
 * does not re-render every frame: a rAF loop only writes the two counters straight into the DOM.
 */
export default function NetworkPanel() {
  const root = useRef<HTMLDivElement>(null);
  const reqEl = useRef<HTMLSpanElement>(null);
  const msEl = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);
  const loaded = useRef(true);
  const [tip, setTip] = useState<number | null>(null);
  const [cur, setCur] = useState(0); // the one row in the tab order; arrow keys move between rows

  const play = useCallback(() => {
    const el = root.current;
    if (!el || !reqEl.current || !msEl.current) return;
    const req = reqEl.current;
    const ms = msEl.current;
    cancelAnimationFrame(raf.current);
    setTip(null);

    const paint = (t: number) => {
      req.textContent = `${ROWS.filter((r) => t >= r.start).length} requests`;
      ms.textContent = `${Math.round(t)} ms`;
      loaded.current = t >= LOAD;
      el.toggleAttribute("data-running", t < END);
    };

    el.removeAttribute("data-started");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      paint(END);
      return;
    }
    el.getBoundingClientRect(); // force a reflow so the CSS animations restart
    el.setAttribute("data-started", "");
    // Start the clock on the first rendered frame, the same moment the CSS animations start.
    let t0 = -1;
    paint(0);
    const tick = (now: number) => {
      if (t0 < 0) t0 = now;
      const t = Math.min(now - t0, END);
      paint(t);
      if (t < END) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  const onRowKey = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") return setTip(null);
    const last = ROWS.length - 1;
    const next =
      e.key === "ArrowDown" ? Math.min(cur + 1, last) : e.key === "ArrowUp" ? Math.max(cur - 1, 0) : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (next === null) return;
    e.preventDefault();
    e.currentTarget.parentElement?.querySelectorAll<HTMLElement>(".dt-row")[next]?.focus();
  };

  useEffect(() => {
    play();
    return () => cancelAnimationFrame(raf.current);
  }, [play]);

  return (
    <div className="devtools" ref={root} role="group" aria-label="Page load trace">
      <div className="dt-toolbar">
        <span className="dt-rec" aria-hidden="true" />
        <span className="dt-title">Network</span>
        <button type="button" className="dt-reload" onClick={play}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Reload
        </button>
        <span className="dt-stat">
          <span className="dt-req" ref={reqEl}>{ROWS.length} requests</span> <span className="dt-sep" />{" "}
          <span ref={msEl}>{END} ms</span>
        </span>
      </div>

      <div className="dt-grid">
        <div className="dt-head">
          <span className="dt-col-name">Name</span>
          <span className="dt-col-size">Size</span>
          <span className="dt-ruler" aria-hidden="true">
            {TICKS.map((ms) => (
              <span key={ms} style={{ left: pct(ms) }}>{ms} ms</span>
            ))}
          </span>
        </div>

        <ul className="dt-rows" role="listbox" aria-label="Requests">
          {ROWS.map((r, i) => (
            <li
              key={r.file}
              className="dt-row"
              role="option"
              aria-selected={tip === i}
              onKeyDown={onRowKey}
              style={at(r.start, r.dur)}
              tabIndex={i === cur ? 0 : -1}
              aria-describedby={tip === i ? "dt-tip" : undefined}
              onMouseEnter={() => loaded.current && setTip(i)}
              onMouseLeave={() => setTip(null)}
              onFocus={() => {
                setCur(i);
                setTip(i);
              }}
              onBlur={() => setTip(null)}
            >
              <span className="dt-col-name">
                <span className={`dt-icon k-${r.kind}`} aria-hidden="true" />
                {r.file}
              </span>
              <span className="dt-col-size">{r.size}</span>
              <span className="dt-track" aria-hidden="true">
                <span className={`dt-bar k-${r.kind}`} style={{ left: pct(r.start), width: pct(r.dur) }} />
              </span>
            </li>
          ))}
        </ul>

        {tip !== null && (
          <div
            id="dt-tip"
            role="tooltip"
            className={`dt-tip ${tip > 5 ? "above" : ""}`}
            style={{ top: HEAD_H + (tip > 5 ? tip : tip + 1) * ROW_H }}
          >
            {ROWS[tip].detail}
          </div>
        )}

        <div className="dt-markers" aria-hidden="true">
          <span className="dt-marker m-fcp" style={{ left: pct(FCP), ...at(FCP) }}><b>FCP</b></span>
          <span className="dt-marker m-lcp" style={{ left: pct(LCP), ...at(LCP) }}><b>LCP</b></span>
          <span className="dt-marker m-load" style={{ left: pct(LOAD), ...at(LOAD) }}><b>Load</b></span>
        </div>
      </div>
    </div>
  );
}
