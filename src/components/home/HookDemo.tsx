"use client";

import { useState } from "react";
import { vars } from "@/lib/css";
import styles from "./HookDemo.module.css";

/**
 * What runtime instrumentation means, in one toy: the same game, the same binary, and a few lines of Frida that change
 * what a method does while it runs. (The agent is simplified from frida-il2cpp-bridge, which AURA builds on.)
 */

const MAX_HEALTH = 100;
const DAMAGE = 25;

const AGENT = [
  'Il2Cpp.perform(() => {',
  '  const Player = Il2Cpp.domain',
  '    .assembly("Assembly-CSharp").image.class("Player");',
  '  const hit = Player.method("TakeDamage");',
  '',
  '  hit.implementation = function () {',
  '    return hit.invoke(0); // damage becomes 0',
  '  };',
  '});',
];

type Entry = { id: number; text: string; hooked: boolean };

export function HookDemo() {
  const [health, setHealth] = useState(MAX_HEALTH);
  const [hooked, setHooked] = useState(false);
  const [log, setLog] = useState<Entry[]>([]);

  const say = (text: string, isHooked: boolean) =>
    setLog((prev) => [{ id: (prev[0]?.id ?? 0) + 1, text, hooked: isHooked }, ...prev].slice(0, 4));

  const hit = () => {
    if (hooked) {
      say(`Player.TakeDamage(${DAMAGE}) → hook calls it with 0. Health stays at ${health}.`, true);
      return;
    }
    const next = Math.max(0, health - DAMAGE);
    setHealth(next);
    say(next === 0 ? `Player.TakeDamage(${DAMAGE}) → health 0. Game over.` : `Player.TakeDamage(${DAMAGE}) → health ${next}.`, false);
  };

  const reset = () => {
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
            <button type="button" className={styles.button} onClick={hit} disabled={health === 0}>
              Take a hit (−{DAMAGE})
            </button>
            <button type="button" className={styles.button} onClick={reset} disabled={health === MAX_HEALTH && log.length === 0}>
              Restart
            </button>
          </div>
        </div>

        <div className={`${styles.panel} ${hooked ? styles.attached : ""}`}>
          <p className={styles.title}>agent.js (Frida)</p>
          <pre className={styles.code}>
            <code>{AGENT.join("\n")}</code>
          </pre>
          <div className={styles.row}>
            <button type="button" className={styles.button} aria-pressed={hooked} onClick={() => setHooked(!hooked)}>
              {hooked ? "Detach the hook" : "Attach the hook"}
            </button>
          </div>
        </div>
      </div>

      <ul className={styles.log} aria-live="polite" aria-label="Game log">
        {log.length === 0 && <li className={styles.empty}>Take a hit, then attach the hook and take it again.</li>}
        {log.map((e) => (
          <li key={e.id} className={e.hooked ? styles.hooked : undefined}>
            {e.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
