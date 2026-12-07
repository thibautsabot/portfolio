"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { profile, projects } from "@/content";
import type { AddonStats } from "@/lib/amo";
import { ChromeIcon, FirefoxIcon } from "@/components/BrowserIcons";

/**
 * projects.bin: the real UTF-8 bytes of every project (name NUL kind NUL), shown as a hex editor with a
 * binary template. Each project's bytes are tinted; hovering a byte or a decoded entry highlights both.
 * When it scrolls into view, a parse cursor sweeps the file and each entry decodes as it is reached.
 */

const HUES = ["document", "style", "image", "script", "font"];
const MORE = "And plenty more on GitHub";
const DURATION = 4500; // ms for the parse cursor to sweep the whole file

const hex2 = (n: number) => n.toString(16).toUpperCase().padStart(2, "0");
const off = (n: number, w = 4) => n.toString(16).toUpperCase().padStart(w, "0");

type Region = { start: number; end: number; nameChars: { ch: string; end: number }[] };

function build() {
  const enc = new TextEncoder();
  const bytes: number[] = [];
  const owner: number[] = []; // byte -> project index
  const regions: Region[] = projects.map((p, pi) => {
    const start = bytes.length;
    const nameChars: Region["nameChars"] = [];
    for (const ch of p.name) {
      const e = enc.encode(ch);
      bytes.push(...e);
      e.forEach(() => owner.push(pi));
      nameChars.push({ ch, end: bytes.length });
    }
    const tail = [0, ...enc.encode(p.kind), 0];
    bytes.push(...tail);
    tail.forEach(() => owner.push(pi));
    return { start, end: bytes.length, nameChars };
  });
  // The closing "more on GitHub" entry gets its own bytes, tinted light red.
  const moreStart = bytes.length;
  const more = [...enc.encode(MORE), 0];
  bytes.push(...more);
  more.forEach(() => owner.push(projects.length));
  regions.push({ start: moreStart, end: bytes.length, nameChars: [] });
  return { bytes, owner, regions };
}

const hue = (i: number) => (i === projects.length ? "k-more" : `k-${HUES[i % HUES.length]}`);

/** A filled star (the Octicons "star-fill" glyph, as on GitHub). */
function Star() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" fill="currentColor">
      <path d="M8 .25a.75.75 0 0 1 .673.418l1.882 3.815 4.21.612a.75.75 0 0 1 .416 1.279l-3.046 2.97.719 4.192a.75.75 0 0 1-1.088.791L8 12.347l-3.766 1.98a.75.75 0 0 1-1.088-.79l.72-4.194L.818 6.374a.75.75 0 0 1 .416-1.28l4.21-.611L7.327.668A.75.75 0 0 1 8 .25Z" />
    </svg>
  );
}

/** Where an extension is installed from: Firefox (with its live users and rating, when known) and Chrome. */
function AddonLine({ firefox, chrome, stats }: { firefox?: string; chrome?: string; stats?: AddonStats }) {
  const users = stats ? `${stats.users.toLocaleString("en-US")} ${stats.users === 1 ? "user" : "users"}` : null;
  const rated = stats !== undefined && stats.rating !== null;
  const reviews = stats ? `${stats.reviews} ${stats.reviews === 1 ? "review" : "reviews"}` : "";
  const summary = users ? `${users}${rated ? `, rated ${stats?.rating?.toFixed(1)} from ${reviews}` : ""}` : null;
  return (
    <span className="px-addon">
      {firefox && (
        <span className="px-addon-group">
          <a className="px-addon-link" href={firefox}>
            <FirefoxIcon />
            Firefox<span className="sr-only"> add-on</span>
          </a>
          {summary && (
            <span title={`On Firefox Add-ons: ${summary}`}>
              <span className="sr-only">{summary}</span>
              <span aria-hidden="true" className="px-addon-stats">
                {users}
                {rated && (
                  <span className="px-addon-rating">
                    <Star />
                    {stats?.rating?.toFixed(1)} ({stats?.reviews})
                  </span>
                )}
              </span>
            </span>
          )}
        </span>
      )}
      {chrome && (
        <a className="px-addon-link" href={chrome}>
          <ChromeIcon />
          Chrome<span className="sr-only"> extension</span>
        </a>
      )}
    </span>
  );
}

export default function ProjectsHex({ addons = {} }: { addons?: Record<string, AddonStats> }) {
  const { bytes, owner, regions } = useMemo(() => build(), []);
  const N = bytes.length;
  const [cursor, setCursor] = useState(N);
  const [armed, setArmed] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    setArmed(true);
    setCursor(0);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - t0) / DURATION);
          setCursor(Math.round(p * N));
          if (p < 1) raf.current = requestAnimationFrame(tick);
        };
        raf.current = requestAnimationFrame(tick);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, [N]);

  const byteClass = (i: number) => {
    const p = owner[i];
    return [
      `rg ${hue(p)}`,
      bytes[i] === 0 ? "nul" : "",
      i < cursor ? "done" : "",
      i === cursor ? "head" : "",
      active !== null && p === active ? "hl" : "",
    ].join(" ");
  };

  const dump = (cols: number) => (
    <div className={`px-dump cols-${cols}`} aria-hidden="true" onPointerLeave={() => setActive(null)}>
      {Array.from({ length: Math.ceil(N / cols) }, (_, r) => {
        const idx = Array.from({ length: cols }, (_c, k) => r * cols + k);
        return (
          <div className="px-row" key={r}>
            <span className="px-off">{off(r * cols)}</span>
            <span className="px-bytes">
              {idx.map((i) =>
                i < N ? (
                  <span key={i} className={byteClass(i)} onPointerEnter={() => setActive(owner[i])}>
                    {hex2(bytes[i])}
                  </span>
                ) : (
                  <span key={i} />
                ),
              )}
            </span>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="tool px-tool" ref={root} data-armed={armed || undefined}>
      <div className="tool-bar">
        <span className="tool-title">Hex</span>
        <span className="tool-file">projects.bin</span>
        <span className="tool-stat">
          {projects.length} picks and the rest, {N} bytes
          {armed && cursor < N ? ", parsing…" : ""}
        </span>
      </div>
      <div className="px-body">
        <ol className="px-list" onMouseLeave={() => setActive(null)}>
          {projects.map((p, i) => {
            const rg = regions[i];
            const parsing = armed && cursor >= rg.start && cursor < rg.end;
            return (
              <li
                key={p.name}
                className={`px-entry ${hue(i)} ${parsing ? "parsing" : ""} ${active === i ? "hl" : ""}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <div className="px-card">
                  <span className="px-addr">
                    0x{off(rg.start)}–0x{off(rg.end - 1)}
                    <span className="px-kind">{p.kind}</span>
                    {p.stars ? (
                      <span className="px-stars" title={`${p.stars} stars on GitHub`}>
                        <Star />
                        {p.stars}
                        <span className="sr-only"> stars on GitHub</span>
                      </span>
                    ) : null}
                  </span>
                  <span className="px-name">
                    <a className="px-link" href={p.url}>
                      {p.name}
                    </a>
                  </span>
                  <span className="px-blurb">{p.blurb}</span>
                  <span className="px-stack">{p.stack.join(", ")}</span>
                  {(p.firefoxAddon || p.chromeExtension) && (
                    <AddonLine
                      firefox={p.firefoxAddon && `https://addons.mozilla.org/en-US/firefox/addon/${p.firefoxAddon}/`}
                      chrome={p.chromeExtension}
                      stats={addons[p.name]}
                    />
                  )}
                </div>
              </li>
            );
          })}
          <li
            className={`px-entry px-more k-more ${armed && cursor >= regions[projects.length].start && cursor < N ? "parsing" : ""} ${active === projects.length ? "hl" : ""}`}
            onMouseEnter={() => setActive(projects.length)}
            onFocus={() => setActive(projects.length)}
            onBlur={() => setActive(null)}
          >
            <div className="px-card">
              <span className="px-addr">
                0x{off(regions[projects.length].start)}–0x{off(N - 1)}
              </span>
              <span className="px-name">
                <a className="px-link" href={`${profile.links.github}?tab=repositories`}>
                  {MORE}
                </a>
              </span>
              <span className="px-blurb">Tools, experiments, Stream Deck plugins and reverse engineering notes.</span>
            </div>
          </li>
        </ol>
        <div className="px-dump-wrap" aria-hidden="true">
          {dump(8)}
          <p className="px-legend">Hover a byte to find its project.</p>
        </div>
      </div>
    </div>
  );
}
