"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./HobbyExtras.module.css";

/* A stylised spur gear train. Pitch radii are proportional to tooth counts. */
const GEARS = [
  { x: 58, radius: 48, teeth: 24, phase: 0 },
  { x: 138, radius: 32, teeth: 16, phase: 180 / 16 },
  { x: 210, radius: 40, teeth: 20, phase: 0 },
];

function gearPath(radius: number, teeth: number) {
  const points = Array.from({ length: teeth }, (_, i) =>
    [[-0.5, -3.5], [-0.30, -3.5], [-0.19, 3.5], [0.19, 3.5], [0.30, -3.5]].map(([offset, depth]) => {
      const a = (i + offset) * 2 * Math.PI / teeth;
      return `${((radius + depth) * Math.cos(a)).toFixed(3)},${((radius + depth) * Math.sin(a)).toFixed(3)}`;
    }),
  ).flat();
  return `M${points.join("L")}Z`;
}

export function Gears() {
  const [running, setRunning] = useState(false);
  const [rpm, setRpm] = useState(30);
  const angle = useRef(0);
  const rotors = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    if (!running) return undefined;
    let frame = 0;
    let previous: number | undefined;
    const tick = (now: number) => {
      const dt = previous === undefined ? 0 : Math.min(now - previous, 50);
      previous = now;
      // 6 degrees per second per RPM. Each adjacent gear reverses direction.
      angle.current = (angle.current + dt * rpm * 6 / 1000) % 7200;
      GEARS.forEach((g, i) => {
        const rotation = g.phase + angle.current * GEARS[0].teeth / g.teeth * (i % 2 === 0 ? 1 : -1);
        rotors.current[i]?.setAttribute("transform", `rotate(${rotation})`);
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, rpm]);

  return (
    <div className={styles.demo}>
      <svg className={styles.gears} viewBox="0 0 270 126" role="img" aria-label="Three meshing gears with 24, 16 and 20 teeth">
        {GEARS.map((g, i) => (
          <g key={g.teeth} transform={`translate(${g.x} 58)`} className={i === 1 ? styles.driverAccent : styles.gear}>
            <g ref={(node) => { rotors.current[i] = node; }} transform={`rotate(${g.phase})`}>
              <path d={gearPath(g.radius, g.teeth)} fill="currentColor" />
              <circle r={g.radius - 11} fill="var(--surface)" stroke="currentColor" strokeWidth="1.5" />
              {[0, 60, 120, 180, 240, 300].map((rotation) => (
                <path key={rotation} d={`M-3.5 -${g.radius - 10}H3.5V-5H-3.5Z`} transform={`rotate(${rotation})`} fill="currentColor" />
              ))}
              <circle r="9" fill="currentColor" />
              <circle r="3.5" fill="var(--surface)" />
            </g>
            <text y="65" textAnchor="middle" className={styles.gearLabel}>{g.teeth}T</text>
          </g>
        ))}
      </svg>
      <div className={styles.controls}>
        <button type="button" className={styles.button} aria-pressed={running} onClick={() => setRunning(!running)}>
          {running ? "Pause" : "Start motor"}
        </button>
        <label className={styles.speed}>
          Speed: {rpm} RPM
          <input type="range" min={5} max={90} step={5} value={rpm} onChange={(e) => setRpm(Number(e.target.value))} />
        </label>
      </div>
      <p className={styles.note}>24 → 16 → 20 teeth · output: {(rpm * 24 / 20).toFixed(0)} RPM · same direction as input</p>
    </div>
  );
}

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
