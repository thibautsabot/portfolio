export type PianoKey = {
  label: string;
  midiNumber: number;
  isBlack: boolean;
  position: number;
};

export type ScheduledNote = { midiNumber: number; startS: number; durationS: number };

const PITCH_NAMES = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
const FIRST_KEY = 60; // middle Do
const LAST_KEY = 72; // the next Do, an octave up

const pitchName = (midiNumber: number) => PITCH_NAMES[midiNumber % 12] ?? "";
const isBlackKey = (midiNumber: number) => pitchName(midiNumber).includes("#");

const keyNumbers = Array.from({ length: LAST_KEY - FIRST_KEY + 1 }, (_, index) => FIRST_KEY + index);

export const PIANO_KEYS: PianoKey[] = keyNumbers.map((midiNumber) => ({
  label: pitchName(midiNumber),
  midiNumber,
  isBlack: isBlackKey(midiNumber),
  position: keyNumbers.filter((other) => other < midiNumber && !isBlackKey(other)).length,
}));

export const frequency = (midiNumber: number) => 440 * 2 ** ((midiNumber - 69) / 12); // La (midi 69) is 440 Hz

const SECONDS_PER_BEAT = 0.3;

type Beat = [midiNumber: number, beats: number];

const OPENING: Beat[] = [64, 64, 65, 67, 67, 65, 64, 62, 60, 60, 62, 64].map((midiNumber) => [midiNumber, 1]); // Mi Mi Fa Sol Sol Fa Mi Re Do Do Re Mi
const ENDING_ON_RE: Beat[] = [
  [64, 1.5],
  [62, 0.5],
  [62, 2],
]; // Mi. Re Re
const ENDING_ON_DO: Beat[] = [
  [62, 1.5],
  [60, 0.5],
  [60, 2],
]; // Re. Do Do
const ODE_TO_JOY: Beat[] = [...OPENING, ...ENDING_ON_RE, ...OPENING, ...ENDING_ON_DO];

function schedule(tune: Beat[]) {
  let startS = 0;
  return tune.map(([midiNumber, beats]): ScheduledNote => {
    const durationS = beats * SECONDS_PER_BEAT;
    const note = { midiNumber, startS, durationS };
    startS += durationS;
    return note;
  });
}

export const MELODY = { title: "Ode to Joy", notes: schedule(ODE_TO_JOY) };
