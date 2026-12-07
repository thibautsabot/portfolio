"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx, vars } from "@/lib/css";
import styles from "./Piano.module.css";

/** A tiny chromatic keyboard, synthesized locally with the Web Audio API. */

type PianoKey = {
  label: string;
  midiNumber: number;
  isBlack: boolean;
  /** Where the key sits, counted in white keys from the left. A black key sits on the line between two white keys. */
  position: number;
};

const PIANO_KEYS: PianoKey[] = [
  { label: "C4", midiNumber: 60, isBlack: false, position: 0 },
  { label: "C♯4", midiNumber: 61, isBlack: true, position: 1 },
  { label: "D4", midiNumber: 62, isBlack: false, position: 1 },
  { label: "D♯4", midiNumber: 63, isBlack: true, position: 2 },
  { label: "E4", midiNumber: 64, isBlack: false, position: 2 },
  { label: "F4", midiNumber: 65, isBlack: false, position: 3 },
  { label: "F♯4", midiNumber: 66, isBlack: true, position: 4 },
  { label: "G4", midiNumber: 67, isBlack: false, position: 4 },
  { label: "G♯4", midiNumber: 68, isBlack: true, position: 5 },
  { label: "A4", midiNumber: 69, isBlack: false, position: 5 },
  { label: "A♯4", midiNumber: 70, isBlack: true, position: 6 },
  { label: "B4", midiNumber: 71, isBlack: false, position: 6 },
  { label: "C5", midiNumber: 72, isBlack: false, position: 7 },
];

const KEY_PRESS_DURATION_IN_SECONDS = 0.75;
const ATTACK_DURATION_IN_SECONDS = 0.012;
const SILENT_GAIN = 0.0001; // an exponential ramp cannot start or end at exactly 0
const LOUDEST_GAIN = 0.12;
const MAX_MELODY_NOTE_DURATION_IN_SECONDS = 0.9;

type MelodyNote = { midiNumber: number; beats: number };

/** Ode to Joy (Beethoven, public domain). */
const ODE_TO_JOY: [midiNumber: number, beats: number][] = [
  [64, 1],
  [64, 1],
  [65, 1],
  [67, 1],
  [67, 1],
  [65, 1],
  [64, 1],
  [62, 1],
  [60, 1],
  [60, 1],
  [62, 1],
  [64, 1],
  [64, 1.5],
  [62, 0.5],
  [62, 2],
  [60, 1],
  [60, 1],
  [62, 1],
  [64, 1],
  [64, 1.5],
  [62, 0.5],
  [62, 2],
];

const MELODY = {
  title: "Ode to Joy",
  secondsPerBeat: 0.3,
  notes: ODE_TO_JOY.map(([midiNumber, beats]): MelodyNote => ({ midiNumber, beats })),
};

const frequencyOf = (midiNumber: number) => 440 * 2 ** ((midiNumber - 69) / 12); // A4 (midi 69) is 440 Hz

export function Piano() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const playingOscillatorsRef = useRef<OscillatorNode[]>([]);
  const melodyTimeoutsRef = useRef<number[]>([]);
  const [litMidiNumber, setLitMidiNumber] = useState<number | null>(null);
  const [isMelodyPlaying, setIsMelodyPlaying] = useState(false);
  const [isAudioUnavailable, setIsAudioUnavailable] = useState(false);

  /** Silences everything that is sounding or scheduled. */
  const cancelSound = useCallback(() => {
    melodyTimeoutsRef.current.forEach(window.clearTimeout);
    melodyTimeoutsRef.current = [];
    playingOscillatorsRef.current.forEach((oscillator) => {
      try {
        oscillator.stop();
      } catch {
        // already stopped
      }
    });
    playingOscillatorsRef.current = [];
  }, []);

  useEffect(
    () => () => {
      cancelSound();
      if (audioContextRef.current) {
        void audioContextRef.current.close().catch(() => undefined);
        audioContextRef.current = null;
      }
    },
    [cancelSound],
  );

  /** Browsers only let audio start after a user gesture, so the context is created on the first click. */
  const getAudioContext = async () => {
    const audioContext = audioContextRef.current ?? new AudioContext();
    audioContextRef.current = audioContext;
    if (audioContext.state === "suspended") await audioContext.resume();
    return audioContext.state === "closed" ? null : audioContext;
  };

  /** Schedules one note on the audio clock: a soft attack, then a fade out. */
  const scheduleNote = (
    audioContext: AudioContext,
    midiNumber: number,
    startTime: number,
    durationInSeconds: number,
  ) => {
    const gain = audioContext.createGain();
    const oscillator = audioContext.createOscillator();
    oscillator.type = "triangle";
    oscillator.frequency.value = frequencyOf(midiNumber);
    gain.gain.setValueAtTime(SILENT_GAIN, startTime);
    gain.gain.exponentialRampToValueAtTime(LOUDEST_GAIN, startTime + ATTACK_DURATION_IN_SECONDS);
    gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, startTime + durationInSeconds);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
      playingOscillatorsRef.current = playingOscillatorsRef.current.filter((playing) => playing !== oscillator);
    };
    oscillator.start(startTime);
    oscillator.stop(startTime + durationInSeconds + 0.05);
    playingOscillatorsRef.current.push(oscillator);
  };

  const playKey = async (key: PianoKey) => {
    try {
      const audioContext = await getAudioContext();
      if (!audioContext) return;
      scheduleNote(audioContext, key.midiNumber, audioContext.currentTime, KEY_PRESS_DURATION_IN_SECONDS);
      setIsAudioUnavailable(false);
    } catch {
      setIsAudioUnavailable(true);
    }
  };

  const markMelodyAsFinished = () => {
    setIsMelodyPlaying(false);
    setLitMidiNumber(null);
  };

  const stopMelody = () => {
    cancelSound();
    markMelodyAsFinished();
  };

  /** Plays the melody on the audio clock, and lights each key with timers that follow the same schedule. */
  const playMelody = async () => {
    if (isMelodyPlaying) return stopMelody();
    try {
      const audioContext = await getAudioContext();
      if (!audioContext) return;
      setIsAudioUnavailable(false);
      setIsMelodyPlaying(true);

      let secondsFromStart = 0;
      MELODY.notes.forEach(({ midiNumber, beats }, noteIndex) => {
        const noteDuration = beats * MELODY.secondsPerBeat;
        const isLastNote = noteIndex === MELODY.notes.length - 1;
        scheduleNote(
          audioContext,
          midiNumber,
          audioContext.currentTime + secondsFromStart,
          Math.min(noteDuration * 1.2, MAX_MELODY_NOTE_DURATION_IN_SECONDS),
        );
        melodyTimeoutsRef.current.push(
          window.setTimeout(() => setLitMidiNumber(midiNumber), secondsFromStart * 1000),
          window.setTimeout(
            () => (isLastNote ? markMelodyAsFinished() : setLitMidiNumber(null)),
            (secondsFromStart + noteDuration) * 1000 - 40,
          ),
        );
        secondsFromStart += noteDuration;
      });
    } catch {
      setIsAudioUnavailable(true);
      setIsMelodyPlaying(false);
    }
  };

  const statusMessage = isAudioUnavailable
    ? "Audio is unavailable in this browser."
    : isMelodyPlaying
      ? `Playing ${MELODY.title}…`
      : "Play a note, or let me play a tune. Sound is generated in your browser.";

  return (
    <div className={styles.demo}>
      <div className={styles.keyboard} role="group" aria-label="Playable piano keyboard">
        {PIANO_KEYS.map((key) => (
          <button
            key={key.midiNumber}
            type="button"
            className={cx(
              key.isBlack ? styles.blackKey : styles.whiteKey,
              litMidiNumber === key.midiNumber && styles.lit,
            )}
            style={vars({ "--position": key.position })}
            aria-label={`Play ${key.label}`}
            onClick={() => {
              void playKey(key);
            }}
          >
            <span>{key.label}</span>
          </button>
        ))}
      </div>
      <div className={styles.tune}>
        <button
          type="button"
          className={styles.tuneButton}
          aria-pressed={isMelodyPlaying}
          onClick={() => {
            void playMelody();
          }}
        >
          {isMelodyPlaying ? "Stop" : `Play “${MELODY.title}”`}
        </button>
      </div>
      <p className={styles.note} aria-live="polite">
        {statusMessage}
      </p>
    </div>
  );
}
