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

/* ---------- Chess: mate in two ---------- */

// White to play: 1.Qg8+! Rxg8 (forced, the queen is guarded by Bc4) 2.Nf7# (smothered mate).
// Qxd8 and Nf7+ at once are the tempting wrong answers.
const START: Record<string, string> = {
  a1: "♖", g1: "♔", f2: "♙", g2: "♙", h2: "♙", d5: "♕", c4: "♗", g5: "♘",
  d8: "♛", f8: "♜", h8: "♚", a7: "♟", b6: "♟", g7: "♟", h7: "♟",
};
const FILES = "abcdefgh";
const INTRO = { level: "log" as Level, text: "White to play. Find the mate in two." };

function ChessPuzzle() {
  const [board, setBoard] = useState(START);
  const [from, setFrom] = useState<string | null>(null);
  const [stage, setStage] = useState<1 | 2>(1);
  const [status, setStatus] = useState<{ level: Level; text: string }>(INTRO);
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
    if (stage === 1 && from === "d5" && sq === "g8") {
      // The only move, and Black's reply is forced.
      const next = { ...board };
      delete next.d5;
      delete next.f8;
      next.g8 = "♜";
      setBoard(next);
      setStage(2);
      setStatus({ level: "log", text: "1.Qg8+ Rxg8 is forced. White to play: mate in one." });
    } else if (stage === 2 && from === "g5" && sq === "f7") {
      const next = { ...board };
      delete next.g5;
      next.f7 = "♘";
      setBoard(next);
      setStatus({ level: "info", text: "2.Nf7#. Checkmate: the king is smothered by its own rook and pawns." });
    } else {
      setStatus({
        level: "warn",
        text: stage === 1 ? "Not it. Hint: sometimes the queen has to be given up." : "Not mate. Hint: the knight has not moved yet.",
      });
    }
    setFrom(null);
  };

  const reset = () => {
    setBoard(START);
    setFrom(null);
    setStage(1);
    setStatus(INTRO);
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
                  className={`chess-sq ${dark ? "dark" : ""} ${from === sq ? "from" : ""} ${solved && sq === "f7" ? "mate" : ""}`}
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
        {(status.level !== "log" || stage === 2) && (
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
