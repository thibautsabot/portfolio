"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cx, vars } from "@/lib/css";
import { MELODY, PIANO_KEYS, type PianoKey } from "./notes";
import { createSynth, type Synth } from "./synth";
import styles from "./Piano.module.css";

const KEY_NOTE_S = 0.75;
const MAX_NOTE_S = 0.9;

export function Piano() {
  const synthRef = useRef<Synth | null>(null);
  const timersRef = useRef<number[]>([]);
  const startingRef = useRef(false); // set while the audio context is still resuming
  const [litNote, setLitNote] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioFailed, setAudioFailed] = useState(false);

  const cancelSound = useCallback(() => {
    timersRef.current.forEach(window.clearTimeout);
    timersRef.current = [];
    synthRef.current?.stop();
  }, []);

  useEffect(() => {
    const synth = createSynth();
    synthRef.current = synth;
    return () => {
      cancelSound();
      synth.close();
    };
  }, [cancelSound]);

  const playKey = async (key: PianoKey) => {
    try {
      const played = await synthRef.current?.play([{ midiNumber: key.midiNumber, startS: 0, durationS: KEY_NOTE_S }]);
      if (played) setAudioFailed(false);
    } catch {
      setAudioFailed(true);
    }
  };

  const endMelody = () => {
    setIsPlaying(false);
    setLitNote(null);
  };

  const stopMelody = () => {
    cancelSound();
    endMelody();
  };

  const playMelody = async () => {
    if (isPlaying) return stopMelody();
    if (startingRef.current) return; // a second click while the first is still waiting would play it twice
    startingRef.current = true;
    try {
      const sounds = MELODY.notes.map((note) => ({ ...note, durationS: Math.min(note.durationS * 1.2, MAX_NOTE_S) }));
      if (!(await synthRef.current?.play(sounds))) return;
      setAudioFailed(false);
      setIsPlaying(true);

      MELODY.notes.forEach(({ midiNumber, startS, durationS }, noteIndex) => {
        const isLastNote = noteIndex === MELODY.notes.length - 1;
        timersRef.current.push(
          window.setTimeout(() => setLitNote(midiNumber), startS * 1000),
          window.setTimeout(() => (isLastNote ? endMelody() : setLitNote(null)), (startS + durationS) * 1000 - 40),
        );
      });
    } catch {
      setAudioFailed(true);
      setIsPlaying(false);
    } finally {
      startingRef.current = false;
    }
  };

  const statusMessage = audioFailed
    ? "Audio is unavailable in this browser."
    : isPlaying
      ? `Playing ${MELODY.title}…`
      : "Play a note, or play a famous tune.";

  return (
    <div className={styles.demo}>
      <fieldset className={styles.keyboard}>
        <legend className="sr-only">Playable piano keyboard</legend>
        {PIANO_KEYS.map((key) => (
          <button
            key={key.midiNumber}
            type="button"
            className={cx(key.isBlack ? styles.blackKey : styles.whiteKey, litNote === key.midiNumber && styles.lit)}
            style={vars({ "--position": key.position })}
            aria-label={`Play ${key.label}`}
            onClick={() => {
              void playKey(key);
            }}
          >
            <span>{key.label}</span>
          </button>
        ))}
      </fieldset>
      <div className={styles.tune}>
        <button
          type="button"
          className={styles.tuneButton}
          aria-pressed={isPlaying}
          onClick={() => {
            void playMelody();
          }}
        >
          {isPlaying ? "Stop" : `Play “${MELODY.title}”`}
        </button>
      </div>
      <p className={styles.note} aria-live="polite">
        {statusMessage}
      </p>
    </div>
  );
}
