"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./HobbyExtras.module.css";

/* A tiny chromatic keyboard, synthesized locally using the Web Audio API. */
const NOTES = [
  { name: "C4", midi: 60, black: false, slot: 0 },
  { name: "C♯4", midi: 61, black: true, slot: 1 },
  { name: "D4", midi: 62, black: false, slot: 1 },
  { name: "D♯4", midi: 63, black: true, slot: 2 },
  { name: "E4", midi: 64, black: false, slot: 2 },
  { name: "F4", midi: 65, black: false, slot: 3 },
  { name: "F♯4", midi: 66, black: true, slot: 4 },
  { name: "G4", midi: 67, black: false, slot: 4 },
  { name: "G♯4", midi: 68, black: true, slot: 5 },
  { name: "A4", midi: 69, black: false, slot: 5 },
  { name: "A♯4", midi: 70, black: true, slot: 6 },
  { name: "B4", midi: 71, black: false, slot: 6 },
  { name: "C5", midi: 72, black: false, slot: 7 },
];

export function Piano() {
  const audio = useRef<AudioContext | null>(null);
  const [last, setLast] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => () => {
    if (audio.current) {
      void audio.current.close().catch(() => undefined);
      audio.current = null;
    }
  }, []);

  const play = async (note: (typeof NOTES)[number]) => {
    try {
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      if (context.state === "suspended") await context.resume();
      if (context.state === "closed") return;
      const now = context.currentTime;
      const frequency = 440 * 2 ** ((note.midi - 69) / 12);
      const gain = context.createGain();
      const oscillator = context.createOscillator();
      oscillator.type = "triangle";
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);
      oscillator.connect(gain).connect(context.destination);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      oscillator.start(now);
      oscillator.stop(now + 0.8);
      setLast(note.name);
      setError(false);
    } catch {
      setError(true);
    }
  };

  return (
    <div className={styles.demo}>
      <div className={styles.keyboard} role="group" aria-label="Playable piano keyboard">
        {NOTES.map((note) => (
          <button
            key={note.midi}
            type="button"
            className={note.black ? styles.blackKey : styles.whiteKey}
            style={{ left: `${note.slot * 12.5 - (note.black ? 3.75 : 0)}%` }}
            aria-label={`Play ${note.name}`}
            onClick={() => { void play(note); }}
          >
            <span>{note.name}</span>
          </button>
        ))}
      </div>
      <p className={styles.note} aria-live="polite">
        {error ? "Audio is unavailable in this browser." : last ? `Last note: ${last}` : "Play a note. Sound is generated in your browser."}
      </p>
    </div>
  );
}
