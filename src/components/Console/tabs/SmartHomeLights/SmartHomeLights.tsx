"use client";

import { useState } from "react";
import { LightbulbIcon } from "@/components/Icons";
import { getProjectUrl } from "@/content";
import { cx } from "@/lib/css";
import styles from "./SmartHomeLights.module.css";
import consoleLine from "@/components/Console/ConsoleLine.module.css";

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
        <LightbulbIcon />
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
          I control my lights, scenes and devices with{" "}
          <a href={getProjectUrl("Stream Deck × SmartThings")}>a Stream Deck plugin I wrote</a>. I actively maintain it
          so other people can use it too!
        </p>
      </div>
    </div>
  );
}
