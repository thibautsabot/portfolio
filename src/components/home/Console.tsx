"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { gameAchievements, getProjectUrl, hobbies } from "@/content";
import { ChessPuzzle } from "./ChessPuzzle";
import { cx } from "@/lib/css";
import styles from "./Console.module.css";
import tool from "../toolWindow.module.css";
import consoleLine from "./consoleLine.module.css";

/** A DevTools panel with one tab per thing I like. */

// The chess puzzle is the first tab, so it is part of the page. The other interactive demos are loaded on demand,
// and start loading as soon as their tab is hovered or focused.
const importLockPick = () => import("./LockPick");
const importFridaHook = () => import("./HookDemo");
const importSmartHomeLights = () => import("./SmartHomeLights");
const importPiano = () => import("./Piano");

// next/dynamic needs its options written inline, so each demo repeats them.
const showLoadingLine = () => <p className={consoleLine.line}>Loading…</p>;
const LockPick = dynamic(() => importLockPick().then((module) => module.LockPick), {
  ssr: false,
  loading: showLoadingLine,
});
const FridaHookDemo = dynamic(() => importFridaHook().then((module) => module.HookDemo), {
  ssr: false,
  loading: showLoadingLine,
});
const SmartHomeLights = dynamic(() => importSmartHomeLights().then((module) => module.SmartHomeLights), {
  ssr: false,
  loading: showLoadingLine,
});
const Piano = dynamic(() => importPiano().then((module) => module.Piano), { ssr: false, loading: showLoadingLine });

const CONSOLE_TABS = [
  { id: "chess", label: "Chess" },
  { id: "mechanisms", label: "Mechanisms", preload: importLockPick },
  { id: "reverse", label: "Reverse engineering", preload: importFridaHook },
  { id: "home", label: "Smart home", preload: importSmartHomeLights },
  { id: "games", label: "Video games" },
  { id: "piano", label: "Piano", preload: importPiano },
] as const;

type TabId = (typeof CONSOLE_TABS)[number]["id"];

/** Lines of text, the first one marked as information like a console message. */
function ConsoleLines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((line, lineIndex) => (
        <p key={line} className={cx(consoleLine.line, lineIndex === 0 && consoleLine.info)}>
          {line}
        </p>
      ))}
    </>
  );
}

function ReverseEngineeringTab() {
  return (
    <>
      <ConsoleLines lines={hobbies.reverseEngineering} />
      <p className={consoleLine.line}>
        I built <a href={getProjectUrl("AURA")}>AURA</a> to inspect Unity IL2CPP applications at runtime.
      </p>
      <FridaHookDemo />
    </>
  );
}

function GamesTab() {
  return (
    <>
      <ConsoleLines lines={hobbies.games} />
      <ul className={styles.achievements}>
        {gameAchievements.map((achievement) => (
          <li key={achievement.title} className={achievement.locked ? styles.locked : undefined}>
            <span className={styles.icon} aria-hidden="true">
              {achievement.icon}
            </span>
            <span>
              <strong>{achievement.title}</strong>
              <span>{achievement.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Console() {
  const [selectedTabId, setSelectedTabId] = useState<TabId>("chess");
  const tabButtons = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  /** Arrow keys, Home and End move between tabs, as in any tab list. */
  const handleTabKeyDown = (event: React.KeyboardEvent) => {
    const selectedIndex = CONSOLE_TABS.findIndex((tab) => tab.id === selectedTabId);
    const lastIndex = CONSOLE_TABS.length - 1;
    const targetIndex = {
      ArrowRight: selectedIndex === lastIndex ? 0 : selectedIndex + 1,
      ArrowLeft: selectedIndex === 0 ? lastIndex : selectedIndex - 1,
      Home: 0,
      End: lastIndex,
    }[event.key];
    const targetTab = targetIndex === undefined ? undefined : CONSOLE_TABS[targetIndex];
    if (!targetTab) return;

    event.preventDefault();
    setSelectedTabId(targetTab.id);
    tabButtons.current[targetTab.id]?.focus();
  };

  return (
    <div className={cx(tool.window, styles.console)}>
      <div className={styles.tabs} role="tablist" aria-label="Things I like">
        {CONSOLE_TABS.map((tab) => (
          <button
            key={tab.id}
            ref={(button) => {
              tabButtons.current[tab.id] = button;
            }}
            id={`console-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selectedTabId === tab.id}
            aria-controls="console-panel"
            tabIndex={selectedTabId === tab.id ? 0 : -1}
            onClick={() => setSelectedTabId(tab.id)}
            onKeyDown={handleTabKeyDown}
            onPointerEnter={"preload" in tab ? tab.preload : undefined}
            onFocus={"preload" in tab ? tab.preload : undefined}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        className={styles.panel}
        id="console-panel"
        role="tabpanel"
        aria-labelledby={`console-tab-${selectedTabId}`}
        tabIndex={0}
      >
        {selectedTabId === "chess" && (
          <>
            <ConsoleLines lines={hobbies.chess} />
            <ChessPuzzle />
          </>
        )}
        {selectedTabId === "mechanisms" && (
          <>
            <ConsoleLines lines={hobbies.mechanisms} />
            <LockPick />
          </>
        )}
        {selectedTabId === "reverse" && <ReverseEngineeringTab />}
        {selectedTabId === "home" && (
          <>
            <ConsoleLines lines={hobbies.smartHome} />
            <SmartHomeLights />
          </>
        )}
        {selectedTabId === "games" && <GamesTab />}
        {selectedTabId === "piano" && (
          <>
            <ConsoleLines lines={hobbies.piano} />
            <Piano />
          </>
        )}
      </div>
    </div>
  );
}
