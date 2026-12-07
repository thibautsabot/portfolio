"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { vars } from "@/lib/css";
import styles from "./Piano.module.css";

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

/** Ode to Joy (Beethoven, public domain): [midi, beats]. */
const MELODY = {
  title: "Ode to Joy",
  beat: 0.4, // seconds
  notes: [
    [64, 1], [64, 1], [65, 1], [67, 1], [67, 1], [65, 1], [64, 1], [62, 1],
    [60, 1], [60, 1], [62, 1], [64, 1], [64, 1.5], [62, 0.5], [62, 2],
  ],
} as const;

export function Piano() {
  const audio = useRef<AudioContext | null>(null);
  const voices = useRef<OscillatorNode[]>([]);
  const timers = useRef<number[]>([]);
  const [lit, setLit] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  const cancel = useCallback(() => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    voices.current.forEach((v) => {
      try {
        v.stop();
      } catch {
        // already stopped
      }
    });
    voices.current = [];
  }, []);

  useEffect(() => () => {
    cancel();
    if (audio.current) {
      void audio.current.close().catch(() => undefined);
      audio.current = null;
    }
  }, [cancel]);

  const context = async () => {
    const c = audio.current ?? new AudioContext();
    audio.current = c;
    if (c.state === "suspended") await c.resume();
    return c.state === "closed" ? null : c;
  };

  /** Schedule one note on the audio clock. */
  const voice = (c: AudioContext, midi: number, when: number, length: number) => {
    const gain = c.createGain();
    const oscillator = c.createOscillator();
    oscillator.type = "triangle";
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.12, when + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + length);
    oscillator.connect(gain).connect(c.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
      voices.current = voices.current.filter((v) => v !== oscillator);
    };
    oscillator.start(when);
    oscillator.stop(when + length + 0.05);
    voices.current.push(oscillator);
  };

  const play = async (note: (typeof NOTES)[number]) => {
    try {
      const c = await context();
      if (!c) return;
      voice(c, note.midi, c.currentTime, 0.75);
      setError(false);
    } catch {
      setError(true);
    }
  };

  const finish = () => {
    setPlaying(false);
    setLit(null);
  };
  const stop = () => {
    cancel();
    finish();
  };

  const playMelody = async () => {
    if (playing) return stop();
    try {
      const c = await context();
      if (!c) return;
      setError(false);
      setPlaying(true);
      let at = 0;
      MELODY.notes.forEach(([midi, beats], k) => {
        const length = beats * MELODY.beat;
        voice(c, midi, c.currentTime + at, Math.min(length * 1.2, 0.9));
        const last = k === MELODY.notes.length - 1;
        timers.current.push(
          window.setTimeout(() => setLit(midi), at * 1000),
          window.setTimeout(() => (last ? finish() : setLit(null)), (at + length) * 1000 - 40),
        );
        at += length;
      });
    } catch {
      setError(true);
      setPlaying(false);
    }
  };

  return (
    <div className={styles.demo}>
      <div className={styles.keyboard} role="group" aria-label="Playable piano keyboard">
        {NOTES.map((note) => (
          <button
            key={note.midi}
            type="button"
            className={`${note.black ? styles.blackKey : styles.whiteKey} ${lit === note.midi ? styles.lit : ""}`}
            style={vars({ "--position": note.slot })}
            aria-label={`Play ${note.name}`}
            onClick={() => { void play(note); }}
          >
            <span>{note.name}</span>
          </button>
        ))}
      </div>
      <div className={styles.tune}>
        <button type="button" className={styles.tuneButton} aria-pressed={playing} onClick={() => { void playMelody(); }}>
          {playing ? "Stop" : `Play “${MELODY.title}”`}
        </button>
      </div>
      <p className={styles.note} aria-live="polite">
        {error ? "Audio is unavailable in this browser." : playing ? `Playing ${MELODY.title}…` : "Play a note, or let me play a tune. Sound is generated in your browser."}
      </p>
    </div>
  );
}
