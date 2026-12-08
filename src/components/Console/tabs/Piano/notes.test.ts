import assert from "node:assert/strict";
import { test } from "node:test";
import { MELODY, PIANO_KEYS, frequency, type ScheduledNote } from "./notes.ts";

await test("the keys run from one Do to the next, with the right black keys", () => {
  assert.deepEqual(
    PIANO_KEYS.map((key) => key.label),
    ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si", "Do"],
  );
  assert.deepEqual(
    PIANO_KEYS.filter((key) => key.isBlack).map((key) => key.label),
    ["Do#", "Re#", "Fa#", "Sol#", "La#"],
  );
  assert.equal(PIANO_KEYS[0]?.midiNumber, 60);
  assert.equal(PIANO_KEYS.at(-1)?.midiNumber, 72);
});

await test("a key sits at the number of white keys before it, so a black key lands between two whites", () => {
  assert.deepEqual(
    PIANO_KEYS.map((key) => key.position),
    [0, 1, 1, 2, 2, 3, 4, 4, 5, 5, 6, 6, 7],
  );
});

// Seconds are added up note by note, so they can be off by a tiny fraction.
const assertAbout = (actual: number | undefined, expected: number, tolerance = 1e-9) =>
  assert.ok(actual !== undefined && Math.abs(actual - expected) < tolerance, `${actual} is not about ${expected}`);

const endOf = (note: ScheduledNote) => note.startS + note.durationS;

await test("La is 440 Hz and an octave doubles the frequency", () => {
  assert.equal(frequency(69), 440);
  assert.equal(frequency(81), 880);
  assertAbout(frequency(60), 261.6256, 0.001);
});

await test("the tune plays its notes one after the other, from the start", () => {
  const { notes } = MELODY;
  assert.equal(notes.length, 30);
  assert.equal(notes[0]?.startS, 0);
  notes.slice(1).forEach((note, index) => assertAbout(note.startS, endOf(notes[index]!)));
});

await test("the tune lasts 32 beats of 0.3 seconds", () => {
  assertAbout(endOf(MELODY.notes.at(-1)!), 9.6);
});

await test("the first line ends on Re and the second resolves to Do", () => {
  const pitches = MELODY.notes.map((note) => note.midiNumber);
  assert.equal(pitches[14], 62);
  assert.equal(pitches[29], 60);
  assert.deepEqual(pitches.slice(0, 12), pitches.slice(15, 27));
});

await test("every note is a key on the keyboard", () => {
  const keys = new Set(PIANO_KEYS.map((key) => key.midiNumber));
  assert.ok(MELODY.notes.every((note) => keys.has(note.midiNumber)));
});
