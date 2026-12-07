"use client";

import { useState } from "react";
import { profile, projects } from "@/content";

/**
 * "Say hello" as a DevTools panel with one tab per thing I like.
 * TODO(thibaut): personalise the lines marked below (favourite games, chess.com username, etc.).
 */

type Level = "info" | "warn" | "error" | "log";
type Line = { level: Level; text: React.ReactNode };

const repo = (name: string) => projects.find((p) => p.name === name)?.url ?? profile.links.github;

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

/* ---------- Chess: mate in one ---------- */

// A back-rank mate: White to play, Ra1–a8 is checkmate.
const START: Record<string, string> = {
  a1: "♖", g1: "♔", f2: "♙", g2: "♙", h2: "♙",
  g8: "♚", f7: "♟", g7: "♟", h7: "♟", d5: "♞",
};
const FILES = "abcdefgh";

function ChessPuzzle() {
  const [board, setBoard] = useState(START);
  const [from, setFrom] = useState<string | null>(null);
  const [status, setStatus] = useState<{ level: Level; text: string }>({ level: "log", text: "White to play. Find the mate in one." });
  const solved = status.level === "info";

  const click = (sq: string) => {
    if (solved) return;
    const piece = board[sq];
    const white = piece && "♔♕♖♗♘♙".includes(piece);
    if (!from) {
      if (white) setFrom(sq);
      return;
    }
    if (sq === from) return setFrom(null);
    if (white) return setFrom(sq);
    if (from === "a1" && sq === "a8") {
      const next = { ...board };
      delete next.a1;
      next.a8 = "♖";
      setBoard(next);
      setStatus({ level: "info", text: "Ra8#. Checkmate: the king is stuck behind its own pawns." });
    } else {
      setStatus({ level: "warn", text: "Not mate. Hint: look at the black king's back rank." });
    }
    setFrom(null);
  };

  const reset = () => {
    setBoard(START);
    setFrom(null);
    setStatus({ level: "log", text: "White to play. Find the mate in one." });
  };

  return (
    <div className="chess">
      <div className="chess-board" role="grid" aria-label="Chess puzzle, white to play">
        {[8, 7, 6, 5, 4, 3, 2, 1].map((rank) => (
          <div role="row" key={rank} className="chess-rank">
            {[...FILES].map((f, fi) => {
              const sq = `${f}${rank}`;
              const dark = (fi + rank) % 2 === 1;
              return (
                <button
                  key={sq}
                  type="button"
                  role="gridcell"
                  aria-label={`${sq}${board[sq] ? `, ${board[sq]}` : ""}`}
                  className={`chess-sq ${dark ? "dark" : ""} ${from === sq ? "from" : ""} ${solved && sq === "a8" ? "mate" : ""}`}
                  onClick={() => click(sq)}
                >
                  {board[sq] ? `${board[sq]}\uFE0E` : ""}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="chess-side">
        <p className={`c-line lv-${status.level}`} aria-live="polite">
          {status.text}
        </p>
        {/* TODO(thibaut): add your chess.com username here if you want people to challenge you. */}
        <p className="c-line lv-log">
          I learn with chess.com lessons, and once wrote{" "}
          <a href="https://github.com/thibautsabot/chess-scrapper">a scraper</a> to keep them offline.
        </p>
        {status.level !== "log" && (
          <button type="button" className="c-btn" onClick={reset}>
            Reset board
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Smart home: the lights ---------- */

function Lights() {
  const [on, setOn] = useState(false);
  return (
    <div className="lights">
      <button type="button" className={`bulb ${on ? "on" : ""}`} aria-pressed={on} onClick={() => setOn(!on)}>
        <svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true">
          <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
        </svg>
        <span className="sr-only">Living room light</span>
      </button>
      <div>
        <p className="c-line lv-log">
          <span className="c-cmd">&gt; lights.livingRoom.toggle()</span>
        </p>
        <p className={`c-line ${on ? "lv-info" : "lv-log"}`} aria-live="polite">
          {on ? "Living room: on. (Not really. Mine are wired to a Stream Deck.)" : "Living room: off. Click the bulb."}
        </p>
        <p className="c-line lv-log">
          My lights, scenes and devices are on <a href={repo("Stream Deck × SmartThings")}>a Stream Deck plugin I wrote</a>.
          Other people with the same setup use it too.
        </p>
      </div>
    </div>
  );
}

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
      <div className="console-tabs" role="tablist" aria-label="Things I like" onKeyDown={onKey}>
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
