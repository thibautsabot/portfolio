"use client";

import { useState } from "react";
import { profile, projects } from "@/content";

/** Interactive Console demos that load on demand: the smart-home lights. (The chess puzzle is the default tab, so it is server-rendered.) */

const repo = (name: string) => projects.find((p) => p.name === name)?.url ?? profile.links.github;

/* ---------- Smart home: the lights ---------- */

export function SmartHomeLights() {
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

