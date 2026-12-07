"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { profile, projects } from "@/content";

/**
 * "Say hello" as a DevTools panel with one tab per thing I like.
 * TODO(thibaut): personalise the lines marked below (favourite games, chess.com username, etc.).
 */

type Level = "info" | "warn" | "error" | "log";
type Line = { level: Level; text: React.ReactNode };

const repo = (name: string) => projects.find((p) => p.name === name)?.url ?? profile.links.github;

// The chess board and the lights are only needed when their tab is opened, so they load on demand.
const loadExtras = () => import("./ConsoleExtras");
const loading = () => <p className="c-line lv-log">Loading…</p>;
const ChessPuzzle = dynamic(() => loadExtras().then((m) => m.ChessPuzzle), { ssr: false, loading });
const Lights = dynamic(() => loadExtras().then((m) => m.Lights), { ssr: false, loading });

const TABS = ["Coding", "Video games", "Chess", "Smart home"] as const;
type Tab = (typeof TABS)[number];

/* ---------- Coding: personality logs ---------- */

const CODING: Line[] = [
  { level: "info", text: "Happiest when a whole team ships faster because of something boring I set up." },
  { level: "warn", text: "Will turn a review comment I write twice into a lint rule. A few of those ended up in Next.js." },
  { level: "error", text: "Uncaught PerformanceError: cannot ignore a slow LCP." },
  { level: "log", text: "Favourite kind of PR: one that deletes more code than it adds." },
];

/* ---------- Video games: achievements ---------- */

const ACHIEVEMENTS = [
  {
    title: "Modder",
    text: "Wrote C# add-ons for League of Legends back in 2018.",
    href: "https://github.com/thibautsabot/EloBuddy-Addons",
    icon: "⚔︎",
  },
  {
    title: "Look under the hood",
    text: "Opens Unity games while they run, to see how they are built.",
    href: repo("AURA"),
    icon: "⌖",
  },
  // TODO(thibaut): replace with a real one, e.g. a game you sank hundreds of hours into.
  { title: "Achievement locked", text: "Ask me what I'm playing right now.", locked: true, icon: "?" },
];

/* ---------- Panel ---------- */

function Lines({ lines }: { lines: Line[] }) {
  return (
    <>
      {lines.map((l, i) => (
        <p key={i} className={`c-line lv-${l.level}`}>
          {l.text}
        </p>
      ))}
    </>
  );
}

const COMMAND: Record<Tab, string> = {
  Coding: "thibaut.coding.logs()",
  "Video games": "thibaut.games.achievements",
  Chess: "thibaut.chess.puzzle()",
  "Smart home": "thibaut.home",
};

export default function Console() {
  const [tab, setTab] = useState<Tab>("Coding");

  const onKey = (e: React.KeyboardEvent) => {
    const i = TABS.indexOf(tab);
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = TABS[(i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length];
      setTab(next);
      document.getElementById(`ctab-${next}`)?.focus();
    }
  };

  return (
    <div className="tool console">
      <div className="console-tabs" role="tablist" aria-label="Things I like">
        {TABS.map((t) => (
          <button
            key={t}
            id={`ctab-${t}`}
            type="button"
            role="tab"
            aria-selected={tab === t}
            aria-controls="cpanel"
            tabIndex={tab === t ? 0 : -1}
            onClick={() => setTab(t)}
            onKeyDown={onKey}
            onPointerEnter={t === "Chess" || t === "Smart home" ? loadExtras : undefined}
            onFocus={t === "Chess" || t === "Smart home" ? loadExtras : undefined}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="console-panel" id="cpanel" role="tabpanel" aria-labelledby={`ctab-${tab}`}>
        <p className="c-line lv-cmd">
          <span className="c-caret" aria-hidden="true">
            &gt;
          </span>
          {COMMAND[tab]}
        </p>
        {tab === "Coding" && <Lines lines={CODING} />}
        {tab === "Video games" && (
          <ul className="achievements">
            {ACHIEVEMENTS.map((a) => (
              <li key={a.title} className={a.locked ? "locked" : ""}>
                <span className="ach-icon" aria-hidden="true">
                  {a.icon}
                </span>
                <span>
                  <strong>{a.href ? <a href={a.href}>{a.title}</a> : a.title}</strong>
                  <span>{a.text}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
        {tab === "Chess" && <ChessPuzzle />}
        {tab === "Smart home" && <Lights />}
      </div>
    </div>
  );
}
