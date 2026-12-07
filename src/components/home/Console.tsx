"use client";

import { useRef, useState } from "react";
import { gameAchievements, getProjectUrl, hobbies } from "@/content";
import { ChessPuzzle } from "./ChessPuzzle";
import { HookDemo } from "./HookDemo";
import { LockPick } from "./LockPick";
import { Piano } from "./Piano";
import { SmartHomeLights } from "./SmartHomeLights";
import { cx } from "@/lib/css";
import styles from "./Console.module.css";
import tool from "../toolWindow.module.css";
import consoleLine from "./consoleLine.module.css";

const TABS = [
  { id: "chess", label: "Chess" },
  { id: "mechanisms", label: "Mechanisms" },
  { id: "reverse", label: "Reverse engineering" },
  { id: "home", label: "Smart home" },
  { id: "games", label: "Video games" },
  { id: "piano", label: "Piano" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function ConsoleLines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((line, index) => (
        <p key={line} className={cx(consoleLine.line, index === 0 && consoleLine.info)}>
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
      <HookDemo />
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
  const [selected, setSelected] = useState<TabId>("chess");
  const tabButtons = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  const handleTabKeyDown = (event: React.KeyboardEvent) => {
    const selectedIndex = TABS.findIndex((tab) => tab.id === selected);
    const lastIndex = TABS.length - 1;
    const targetIndex = {
      ArrowRight: selectedIndex === lastIndex ? 0 : selectedIndex + 1,
      ArrowLeft: selectedIndex === 0 ? lastIndex : selectedIndex - 1,
      Home: 0,
      End: lastIndex,
    }[event.key];
    const targetTab = targetIndex === undefined ? undefined : TABS[targetIndex];
    if (!targetTab) return;

    event.preventDefault();
    setSelected(targetTab.id);
    tabButtons.current[targetTab.id]?.focus();
  };

  return (
    <div className={cx(tool.window, styles.console)}>
      <div className={styles.tabs} role="tablist" aria-label="Things I like">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            ref={(button) => {
              tabButtons.current[tab.id] = button;
            }}
            id={`console-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected === tab.id}
            aria-controls="console-panel"
            tabIndex={selected === tab.id ? 0 : -1}
            onClick={() => setSelected(tab.id)}
            onKeyDown={handleTabKeyDown}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        className={styles.panel}
        id="console-panel"
        role="tabpanel"
        aria-labelledby={`console-tab-${selected}`}
        tabIndex={0}
      >
        {selected === "chess" && (
          <>
            <ConsoleLines lines={hobbies.chess} />
            <ChessPuzzle />
          </>
        )}
        {selected === "mechanisms" && (
          <>
            <ConsoleLines lines={hobbies.mechanisms} />
            <LockPick />
          </>
        )}
        {selected === "reverse" && <ReverseEngineeringTab />}
        {selected === "home" && (
          <>
            <ConsoleLines lines={hobbies.smartHome} />
            <SmartHomeLights />
          </>
        )}
        {selected === "games" && <GamesTab />}
        {selected === "piano" && (
          <>
            <ConsoleLines lines={hobbies.piano} />
            <Piano />
          </>
        )}
      </div>
    </div>
  );
}
