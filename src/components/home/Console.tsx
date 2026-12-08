"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useRef, useState } from "react";
import { gameAchievements, getProjectUrl, hobbies } from "@/content";
import { ChessPuzzle } from "./ChessPuzzle";
import { cx } from "@/lib/css";
import styles from "./Console.module.css";
import tool from "../toolWindow.module.css";
import consoleLine from "./consoleLine.module.css";

// Chess is the default tab, so it ships with the page. The others are lazy and prefetch when their tab is
// hovered or focused.
const loadLockPick = () => import("./LockPick");
const loadHookDemo = () => import("./HookDemo");
const loadLights = () => import("./SmartHomeLights");
const loadPiano = () => import("./Piano");

// same size as the demo so nothing jumps
function Skeleton({ shape }: { shape: "lock" | "hook" | "lights" | "piano" }) {
  return (
    <div className={cx(styles.skeleton, styles[shape])}>
      <span className="sr-only">Loading…</span>
      <div className={styles.shapes} aria-hidden="true">
        {shape === "hook" ? (
          <div className={styles.pair}>
            <span className={styles.block} />
            <span className={styles.block} />
          </div>
        ) : (
          <span className={styles.block} />
        )}
        {(shape === "lock" || shape === "piano") && <span className={styles.controls} />}
        <div className={styles.lines}>
          <span className={styles.line} />
          {shape === "lock" && <span className={styles.line} />}
          <span className={cx(styles.line, styles.short)} />
        </div>
      </div>
    </div>
  );
}

// next/dynamic wants literal options, hence the copy-paste.
const LockPick = dynamic(() => loadLockPick().then((module) => module.LockPick), {
  ssr: false,
  loading: () => <Skeleton shape="lock" />,
});
const HookDemo = dynamic(() => loadHookDemo().then((module) => module.HookDemo), {
  ssr: false,
  loading: () => <Skeleton shape="hook" />,
});
const SmartHomeLights = dynamic(() => loadLights().then((module) => module.SmartHomeLights), {
  ssr: false,
  loading: () => <Skeleton shape="lights" />,
});
const Piano = dynamic(() => loadPiano().then((module) => module.Piano), {
  ssr: false,
  loading: () => <Skeleton shape="piano" />,
});

const TABS = [
  { id: "chess", label: "Chess" },
  { id: "mechanisms", label: "Mechanisms", preload: loadLockPick },
  { id: "reverse", label: "Reverse engineering", preload: loadHookDemo },
  { id: "home", label: "Smart home", preload: loadLights },
  { id: "games", label: "Video games" },
  { id: "piano", label: "Piano", preload: loadPiano },
] as const;

type TabId = (typeof TABS)[number]["id"];

const LINK = /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]+)\)/g;

/** A line of text where [label](https://address) is a link. */
function withLinks(line: string) {
  return line.split(LINK).map((part, index, parts) => {
    if (index % 3 === 0) return part; // plain text
    if (index % 3 === 2) return null; // the address, used with the label before it
    return (
      <a key={index} href={parts[index + 1]}>
        {part}
      </a>
    );
  });
}

function ConsoleLines({ lines }: { lines: readonly string[] }) {
  return (
    <>
      {lines.map((line, index) => (
        <p key={line} className={cx(consoleLine.line, index === 0 && consoleLine.info)}>
          {withLinks(line)}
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
            <Image className={styles.gameLogo} src={achievement.logo} alt="" width={160} height={64} unoptimized />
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
