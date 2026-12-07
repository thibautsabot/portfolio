"use client";

import { useState } from "react";
import { vars } from "@/lib/css";
import styles from "./HookDemo.module.css";

/**
 * What runtime instrumentation means, in one toy: the same game, the same binary, and a few lines of Frida that change
 * what a method does while it runs. (The agent is simplified from frida-il2cpp-bridge, which AURA builds on.)
 */

const MAX_HEALTH = 100;
const DAMAGE_PER_HIT = 25;
const LOG_LENGTH = 4;

const AGENT_SOURCE_LINES = [
  "Il2Cpp.perform(() => {",
  "  const Player = Il2Cpp.domain",
  '    .assembly("Assembly-CSharp").image.class("Player");',
  '  const hit = Player.method("TakeDamage");',
  "",
  "  hit.implementation = function () {",
  "    return hit.invoke(0); // damage becomes 0",
  "  };",
  "});",
];

type LogEntry = { id: number; text: string; wasHooked: boolean };

export function HookDemo() {
  const [health, setHealth] = useState(MAX_HEALTH);
  const [isHookAttached, setIsHookAttached] = useState(false);
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);

  /** Newest first, and only the latest few. */
  const addLogEntry = (text: string, wasHooked: boolean) =>
    setLogEntries((previous) =>
      [{ id: (previous[0]?.id ?? 0) + 1, text, wasHooked }, ...previous].slice(0, LOG_LENGTH),
    );

  const takeHit = () => {
    if (isHookAttached) {
      addLogEntry(`Player.TakeDamage(${DAMAGE_PER_HIT}) → hook calls it with 0. Health stays at ${health}.`, true);
      return;
    }
    const remainingHealth = Math.max(0, health - DAMAGE_PER_HIT);
    setHealth(remainingHealth);
    const outcome = remainingHealth === 0 ? "health 0. Game over." : `health ${remainingHealth}.`;
    addLogEntry(`Player.TakeDamage(${DAMAGE_PER_HIT}) → ${outcome}`, false);
  };

  const restartGame = () => {
    setHealth(MAX_HEALTH);
    setLogEntries([]);
  };

  return (
    <div className={styles.demo}>
      <div className={styles.grid}>
        <div className={styles.panel}>
          <p className={styles.title}>game (running)</p>
          <div className={styles.health} role="img" aria-label={`Health ${health} out of ${MAX_HEALTH}`}>
            <span className={styles.fill} style={vars({ "--health": health / MAX_HEALTH })} />
          </div>
          <p className={styles.stat}>
            health: <strong>{health}</strong>
          </p>
          <div className={styles.row}>
            <button type="button" className={styles.button} onClick={takeHit} disabled={health === 0}>
              Take a hit (−{DAMAGE_PER_HIT})
            </button>
            <button
              type="button"
              className={styles.button}
              onClick={restartGame}
              disabled={health === MAX_HEALTH && logEntries.length === 0}
            >
              Restart
            </button>
          </div>
        </div>

        <div className={`${styles.panel} ${isHookAttached ? styles.attached : ""}`}>
          <p className={styles.title}>agent.js (Frida)</p>
          <pre className={styles.code}>
            <code>{AGENT_SOURCE_LINES.join("\n")}</code>
          </pre>
          <div className={styles.row}>
            <button
              type="button"
              className={styles.button}
              aria-pressed={isHookAttached}
              onClick={() => setIsHookAttached(!isHookAttached)}
            >
              {isHookAttached ? "Detach the hook" : "Attach the hook"}
            </button>
          </div>
        </div>
      </div>

      <ul className={styles.log} aria-live="polite" aria-label="Game log">
        {logEntries.length === 0 && (
          <li className={styles.empty}>Take a hit, then attach the hook and take it again.</li>
        )}
        {logEntries.map((entry) => (
          <li key={entry.id} className={entry.wasHooked ? styles.hooked : undefined}>
            {entry.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
