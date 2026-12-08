import { frequency, type ScheduledNote } from "./notes";

const ATTACK_S = 0.012;
const SILENT_GAIN = 0.0001; // an exponential ramp cannot start or end at exactly 0
const LOUDEST_GAIN = 0.12;

export function createSynth() {
  let audioContext: AudioContext | null = null;
  let sounding: OscillatorNode[] = [];
  let closed = false;

  const getAudioContext = async () => {
    const context = audioContext ?? new AudioContext();
    audioContext = context;
    if (context.state === "suspended") await context.resume();
    return closed || context.state === "closed" ? null : context;
  };

  const scheduleNote = (context: AudioContext, { midiNumber, startS, durationS }: ScheduledNote, now: number) => {
    const startTime = now + startS;
    const gain = context.createGain();
    const oscillator = context.createOscillator();
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency(midiNumber);
    gain.gain.setValueAtTime(SILENT_GAIN, startTime);
    gain.gain.exponentialRampToValueAtTime(LOUDEST_GAIN, startTime + ATTACK_S);
    gain.gain.exponentialRampToValueAtTime(SILENT_GAIN, startTime + durationS);
    oscillator.connect(gain).connect(context.destination);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
      sounding = sounding.filter((playing) => playing !== oscillator);
    };
    oscillator.start(startTime);
    oscillator.stop(startTime + durationS + 0.05);
    sounding.push(oscillator);
  };

  const stop = () => {
    sounding.forEach((oscillator) => {
      try {
        oscillator.stop();
      } catch {
        // already stopped
      }
    });
    sounding = [];
  };

  const close = () => {
    closed = true;
    stop();
    if (audioContext) {
      void audioContext.close().catch(() => undefined);
      audioContext = null;
    }
  };

  return {
    async play(notes: ScheduledNote[]) {
      const context = await getAudioContext();
      if (!context) return false;
      notes.forEach((note) => scheduleNote(context, note, context.currentTime));
      return true;
    },

    stop,
    close,
  };
}

export type Synth = ReturnType<typeof createSynth>;
