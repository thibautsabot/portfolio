"use client";

import { useState } from "react";
import { cx, vars } from "@/lib/css";
import styles from "./HookDemo.module.css";

// Runtime instrumentation in one toy: the same running game, and a few lines of Frida that change what a method
// does. The agent is simplified from frida-il2cpp-bridge, which AURA builds on.

const MAX_HEALTH = 100;
const DAMAGE = 25;
const LOG_LENGTH = 4;

const AGENT_LINES = [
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

type LogEntry = { id: number; text: string; hooked: boolean };

export function HookDemo() {
  const [health, setHealth] = useState(MAX_HEALTH);
  const [isHooked, setIsHooked] = useState(false);
  const [log, setLog] = useState<LogEntry[]>([]);

  const addLog = (text: string, hooked: boolean) =>
    setLog((previous) => [{ id: (previous[0]?.id ?? 0) + 1, text, hooked }, ...previous].slice(0, LOG_LENGTH));

  const takeHit = () => {
    if (isHooked) {
      addLog(`Player.TakeDamage(${DAMAGE}) → hook calls it with 0. Health stays at ${health}.`, true);
      return;
    }
    const nextHealth = Math.max(0, health - DAMAGE);
    setHealth(nextHealth);
    const outcome = nextHealth === 0 ? "health 0. Game over." : `health ${nextHealth}.`;
    addLog(`Player.TakeDamage(${DAMAGE}) → ${outcome}`, false);
  };

  const restart = () => {
    setHealth(MAX_HEALTH);
    setLog([]);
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
              Take a hit (−{DAMAGE})
            </button>
            <button
              type="button"
              className={styles.button}
              onClick={restart}
              disabled={health === MAX_HEALTH && log.length === 0}
            >
              Restart
            </button>
          </div>
        </div>

        <div className={cx(styles.panel, isHooked && styles.attached)}>
          <p className={styles.title}>agent.js (Frida)</p>
          <pre className={styles.code}>
            <code>{AGENT_LINES.join("\n")}</code>
          </pre>
          <div className={styles.row}>
            <button
              type="button"
              className={styles.button}
              aria-pressed={isHooked}
              onClick={() => setIsHooked(!isHooked)}
            >
              {isHooked ? "Detach the hook" : "Attach the hook"}
            </button>
          </div>
        </div>
      </div>

      <ul className={styles.log} aria-live="polite" aria-label="Game log">
        {log.length === 0 && <li className={styles.empty}>Take a hit, then attach the hook and take it again.</li>}
        {log.map((entry) => (
          <li key={entry.id} className={entry.hooked ? styles.hooked : undefined}>
            {entry.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
