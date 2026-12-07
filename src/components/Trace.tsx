"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import ContactLinks from "@/components/ContactLinks";
import { profile, nextjsPrCount } from "@/content";

type Kind = "document" | "font" | "script" | "fetch" | "style" | "wasm" | "image";

type Row = { file: string; kind: Kind; start: number; dur: number; size: string; detail: string };

const ROWS: Row[] = [
  { file: "thibaut.html", kind: "document", start: 0, dur: 110, size: "2013", detail: "Building for the web since 2013, after an Epitech master's." },
  { file: "geist.woff2", kind: "font", start: 120, dur: 190, size: "variable", detail: "Fonts preloaded and swapped, so nothing jumps while you read." },
  { file: "typescript.js", kind: "script", start: 130, dur: 300, size: "daily", detail: "TypeScript, React and Next.js every day. Node.js and React Native before that." },
  { file: "leboncoin.chunk.js", kind: "script", start: 220, dur: 380, size: "8 years", detail: "From frontend developer to leading a web division of 60+ developers, for 30M monthly visitors." },
  { file: `${profile.current.company.toLowerCase()}.chunk.js`, kind: "script", start: 300, dur: 300, size: "current", detail: `${profile.role} at ${profile.current.company}, on credit and banking products.` },
  { file: "next.js.patch", kind: "fetch", start: 420, dur: 320, size: `${nextjsPrCount} PRs`, detail: `${nextjsPrCount} pull requests merged into Next.js, mostly ESLint rules.` },
  { file: "perf-budget.css", kind: "style", start: 500, dur: 140, size: "every PR", detail: "Performance and bundle budgets checked in CI on every pull request." },
  { file: "frida-agent.wasm", kind: "wasm", start: 560, dur: 520, size: "IL2CPP", detail: "Side quest: inspecting Unity games at runtime with Frida." },
  { file: "streamdeck.plugin", kind: "fetch", start: 700, dur: 260, size: "66 ★", detail: "A Stream Deck plugin that runs my smart home, used by others too." },
  { file: "portrait.jpg", kind: "image", start: 760, dur: 560, size: "640×640", detail: "Hi, that's me." },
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

export default function Trace() {
  const [t, setT] = useState(END);
  const [started, setStarted] = useState(false);
  const [tip, setTip] = useState<number | null>(null);
  const raf = useRef(0);

  const play = useCallback(() => {
    cancelAnimationFrame(raf.current);
    setStarted(true);
    setTip(null);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(END);
      return;
    }
    const t0 = performance.now();
    setT(0);
    const tick = (now: number) => {
      const elapsed = now - t0;
      setT(Math.min(elapsed, END));
      if (elapsed < END) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    play();
    return () => cancelAnimationFrame(raf.current);
  }, [play]);

  const fcp = t >= FCP;
  const lcp = t >= LCP;
  const faceRow = ROWS[ROWS.length - 1];
  const face = t >= faceRow.start + faceRow.dur;
  const loaded = t >= LOAD;
  const visible = ROWS.filter((r) => t >= r.start).length;

  return (
    <section className="hero" data-started={started || undefined} aria-label="Introduction">
      <div className="viewport">
        <div className="viewport-text">
          <p className={`paint kicker ${fcp ? "painted" : ""}`} data-mark={`FCP ${FCP} ms`} data-tag="p">
            {profile.role} at{" "}
            <a href={profile.current.url}>{profile.current.company}</a>, {profile.location}
          </p>
          <div className="name-row">
            <h1 className={`paint name lcp ${lcp ? "painted" : ""}`} data-mark={`LCP ${LCP} ms`} data-tag="h1">
              <span>Thibaut</span>
              <span>Sabot</span>
            </h1>
            <div className="face">
              <Image src="/portrait.jpg" alt="Portrait of Thibaut Sabot" width={320} height={320} priority />
            </div>
          </div>
          <div className="pitch">
            <p>{profile.pitch}</p>
            <ContactLinks />
          </div>
        </div>
      </div>

      <div className="devtools" role="group" aria-label="Page load trace">
        <div className="dt-toolbar">
          <span className={`dt-rec ${t < END ? "on" : ""}`} aria-hidden="true" />
          <span className="dt-title">Network</span>
          <button type="button" className="dt-reload" onClick={play}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9M13.5 2.5v3h-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Reload
          </button>
          <span className="dt-stat">
            <span className="dt-req">{visible} requests</span> <span className="dt-sep" /> {Math.round(t)} ms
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

          <ul className="dt-rows">
            {ROWS.map((r, i) => {
              const progress = Math.min(1, Math.max(0, (t - r.start) / r.dur));
              return (
                <li
                  key={r.file}
                  className={`dt-row ${t >= r.start ? "shown" : ""}`}
                  tabIndex={loaded ? 0 : -1}
                  aria-describedby={tip === i ? "dt-tip" : undefined}
                  onMouseEnter={() => loaded && setTip(i)}
                  onMouseLeave={() => setTip(null)}
                  onFocus={() => setTip(i)}
                  onBlur={() => setTip(null)}
                >
                  <span className="dt-col-name">
                    <span className={`dt-icon k-${r.kind}`} aria-hidden="true" />
                    {r.file}
                  </span>
                  <span className="dt-col-size">{r.size}</span>
                  <span className="dt-track" aria-hidden="true">
                    <span
                      className={`dt-bar k-${r.kind}`}
                      style={{ left: pct(r.start), width: `calc(${pct(r.dur)} * ${progress})` }}
                    />
                  </span>
                </li>
              );
            })}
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
            {fcp && <span className="dt-marker m-fcp" style={{ left: pct(FCP) }}><b>FCP</b></span>}
            {lcp && <span className="dt-marker m-lcp" style={{ left: pct(LCP) }}><b>LCP</b></span>}
            {loaded && <span className="dt-marker m-load" style={{ left: pct(LOAD) }}><b>Load</b></span>}
          </div>
        </div>

      </div>
    </section>
  );
}
