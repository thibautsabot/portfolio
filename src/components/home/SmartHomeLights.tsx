"use client";

import { useState } from "react";
import { getProjectUrl } from "@/content";
import { cx } from "@/lib/css";
import styles from "./SmartHomeLights.module.css";
import consoleLine from "./consoleLine.module.css";

/** The Smart home tab: a light bulb you can switch on and off. */
export function SmartHomeLights() {
  const [isLightOn, setIsLightOn] = useState(false);

  return (
    <div className={styles.lights}>
      <button
        type="button"
        className={cx(styles.bulb, isLightOn && styles.on)}
        aria-pressed={isLightOn}
        onClick={() => setIsLightOn(!isLightOn)}
      >
        <svg viewBox="0 0 24 24" width="56" height="56" aria-hidden="true">
          <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
        </svg>
        <span className="sr-only">Living room light</span>
      </button>
      <div>
        <p className={cx(consoleLine.line, styles.line)}>
          <span className={consoleLine.cmd}>&gt; lights.livingRoom.toggle()</span>
        </p>
        <p className={cx(consoleLine.line, isLightOn && consoleLine.info, styles.line)} aria-live="polite">
          {isLightOn
            ? "Living room: on. (Not really. Mine are wired to a Stream Deck.)"
            : "Living room: off. Click the bulb."}
        </p>
        <p className={cx(consoleLine.line, styles.line)}>
          My lights, scenes and devices are on{" "}
          <a href={getProjectUrl("Stream Deck × SmartThings")}>a Stream Deck plugin I wrote</a>. Other people with the
          same setup use it too.
        </p>
      </div>
    </div>
  );
}
