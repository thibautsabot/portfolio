"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { gameAchievements, hobbies, profile, projects } from "@/content";
import { ChessPuzzle } from "./ChessPuzzle";

/** A DevTools panel with one tab per thing I like. */

type Level = "info" | "log";
type Line = { level: Level; text: React.ReactNode };

const repo = (name: string) => projects.find((p) => p.name === name)?.url ?? profile.links.github;

// The chess puzzle is the first tab, so it is part of the page. The other interactive demos are loaded on demand,
// with preloading on hover and focus.
const loadExtras = () => import("./ConsoleExtras");
const loadLockPick = () => import("./LockPick");
const loadHobbies = () => import("./HobbyExtras");
const loading = () => <p className="c-line lv-log">Loading…</p>;
const Lights = dynamic(() => loadExtras().then((m) => m.Lights), { ssr: false, loading });
const LockPick = dynamic(() => loadLockPick().then((m) => m.LockPick), { ssr: false, loading });
const Piano = dynamic(() => loadHobbies().then((m) => m.Piano), { ssr: false, loading });

const TABS = [
  { id: "chess", label: "Chess", command: "thibaut.chess.puzzle()" },
  { id: "mechanisms", label: "Mechanisms", command: "thibaut.mechanisms.explore()", preload: loadLockPick },
  { id: "reverse", label: "Reverse engineering", command: "thibaut.inspect()" },
  { id: "home", label: "Smart home", command: "thibaut.home.status()", preload: loadExtras },
  { id: "games", label: "Video games", command: "thibaut.games.achievements" },
  { id: "piano", label: "Piano", command: "thibaut.piano.play()", preload: loadHobbies },
] as const;

type Tab = (typeof TABS)[number]["id"];

function Lines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((text, i) => <p key={text} className={`c-line lv-${i === 0 ? "info" : "log"}`}>{text}</p>)}
    </>
  );
}

function Line({ level, text }: Line) {
  return <p className={`c-line lv-${level}`}>{text}</p>;
}

function ReverseEngineering() {
  return (
    <>
      <Lines lines={hobbies.reverseEngineering} />
      <Line level="log" text={<>I built <a href={repo("AURA")}>AURA</a> to inspect Unity IL2CPP applications at runtime.</>} />
      <div style={{ padding: "12px 16px 0", fontFamily: "var(--font-mono), ui-monospace, monospace", fontSize: "0.85rem" }}>
        <p style={{ margin: "0 0 8px", color: "var(--muted)" }}>Example runtime tree · expand to inspect</p>
        <details open>
          <summary>Assembly-CSharp</summary>
          <div style={{ paddingInlineStart: 20 }}>
            <details>
              <summary>PlayerController</summary>
              <div style={{ paddingInlineStart: 20 }}>
                <div>fields: health, position</div>
                <div>methods: Move(), Update()</div>
              </div>
            </details>
            <details>
              <summary>GameManager</summary>
              <div style={{ paddingInlineStart: 20 }}>
                <div>fields: currentState</div>
                <div>methods: Start(), Reset()</div>
              </div>
            </details>
          </div>
        </details>
      </div>
    </>
  );
}

export default function Console() {
  const [tab, setTab] = useState<Tab>("chess");
  const current = TABS.find((t) => t.id === tab) ?? TABS[0];

  const onKey = (e: React.KeyboardEvent) => {
    const i = TABS.findIndex((t) => t.id === tab);
    let nextIndex: number;
    switch (e.key) {
      case "ArrowRight": nextIndex = (i + 1) % TABS.length; break;
      case "ArrowLeft": nextIndex = (i + TABS.length - 1) % TABS.length; break;
      case "Home": nextIndex = 0; break;
      case "End": nextIndex = TABS.length - 1; break;
      default: return;
    }
    e.preventDefault();
    const next = TABS[nextIndex].id;
    setTab(next);
    document.getElementById(`ctab-${next}`)?.focus();
  };

  return (
    <div className="tool console">
      <div className="console-tabs" role="tablist" aria-label="Things I like">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`ctab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls="cpanel"
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => setTab(t.id)}
            onKeyDown={onKey}
            onPointerEnter={"preload" in t ? t.preload : undefined}
            onFocus={"preload" in t ? t.preload : undefined}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="console-panel" id="cpanel" role="tabpanel" aria-labelledby={`ctab-${tab}`} tabIndex={0}>
        <p className="c-line lv-cmd">
          <span className="c-caret" aria-hidden="true">&gt;</span>
          {current.command}
        </p>
        {tab === "mechanisms" && <><Lines lines={hobbies.mechanisms} /><LockPick /></>}
        {tab === "reverse" && <ReverseEngineering />}
        {tab === "home" && <><Lines lines={hobbies.smartHome} /><Lights /></>}
        {tab === "games" && (
          <>
            <Lines lines={hobbies.games} />
            <ul className="achievements">
              {gameAchievements.map((a) => (
                <li key={a.title} className={a.locked ? "locked" : ""}>
                  <span className="ach-icon" aria-hidden="true">{a.icon}</span>
                  <span><strong>{a.title}</strong><span>{a.text}</span></span>
                </li>
              ))}
            </ul>
          </>
        )}
        {tab === "chess" && <><Lines lines={hobbies.chess} /><ChessPuzzle /></>}
        {tab === "piano" && <><Lines lines={hobbies.piano} /><Piano /></>}
      </div>
    </div>
  );
}
