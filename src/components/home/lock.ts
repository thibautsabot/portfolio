/**
 * The rules of a pin tumbler lock:
 * - Without tension the pins just spring back (it starts on: release it to see).
 * - With tension the plug binds on one pin at a time, in a random order. That pin moves stiffly.
 * - Lift the binding pin until the gap between its two halves reaches the shear line and it sets with a click.
 *   Lift too far and it oversets: release tension to drop every pin and start again.
 * - Set all five pins and the plug turns.
 */

export const PIN_COUNT = 5;
export const MAX_LIFT = 56;
const SET_TOLERANCE = 4.5; // how far from the shear line a pin still counts as set
const BINDING_STIFFNESS = 0.45; // how much of your push the binding pin follows
const MIN_LIFT_TO_SET = 16;
const MAX_LIFT_TO_SET = 38;
const OVERSET_JUMP = 3;

type MessageTone = "info" | "ok" | "warn";

export type LockState = {
  liftToSet: number[]; // per pin: the lift that puts its gap exactly on the shear line
  bindingOrder: number[];
  lifts: number[];
  isSet: boolean[];
  oversetPin: number | null; // the pin that went too far, if any
  hasTension: boolean;
  isOpen: boolean;
  oversets: number;
  firstMoveAt: number | null; // performance.now() of the first push, to time the pick
  message: string;
  tone: MessageTone;
};

const HINT =
  "Tension is on. Lift the pins: one of them moves stiffly, and that is the binding pin. Raise it until it clicks.";

export const clamp = (value: number, lowest: number, highest: number) => Math.min(highest, Math.max(lowest, value));
export const countSetPins = (lock: LockState) => lock.isSet.filter(Boolean).length;
const pluralize = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

// Tension starts on: releasing it shows the pins springing back.
export function createLock(random = Math.random): LockState {
  // Shuffled by sorting the pins on a random key.
  const bindingOrder = Array.from({ length: PIN_COUNT }, (_, pin) => ({ pin, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map(({ pin }) => pin);
  return {
    liftToSet: Array.from(
      { length: PIN_COUNT },
      () => MIN_LIFT_TO_SET + Math.round(random() * (MAX_LIFT_TO_SET - MIN_LIFT_TO_SET)),
    ),
    bindingOrder,
    lifts: Array<number>(PIN_COUNT).fill(0),
    isSet: Array<boolean>(PIN_COUNT).fill(false),
    oversetPin: null,
    hasTension: true,
    isOpen: false,
    oversets: 0,
    firstMoveAt: null,
    message: HINT,
    tone: "info",
  };
}

/** The pin the plug is binding on right now: only exists under tension. */
export const getBindingPin = (lock: LockState) =>
  lock.hasTension && !lock.isOpen ? lock.bindingOrder.find((pin) => !lock.isSet[pin]) : undefined;

/** Pushes a pin up (or down, with a negative amount). The binding pin follows only part of the push: that is what makes it feel stiff. */
export function liftPin(lock: LockState, pin: number, amount: number, now: number): LockState {
  const currentLift = lock.lifts[pin];
  const liftNeeded = lock.liftToSet[pin];
  if (currentLift === undefined || liftNeeded === undefined) return lock; // not a pin of this lock
  if (lock.isOpen || lock.isSet[pin] || lock.oversetPin === pin) return lock;

  const isBinding = getBindingPin(lock) === pin;
  const lift = clamp(currentLift + amount * (isBinding ? BINDING_STIFFNESS : 1), 0, MAX_LIFT);
  const next: LockState = {
    ...lock,
    firstMoveAt: lock.firstMoveAt ?? now,
    lifts: lock.lifts.with(pin, lift),
  };
  if (!isBinding) return next;

  if (Math.abs(lift - liftNeeded) <= SET_TOLERANCE) {
    next.lifts = lock.lifts.with(pin, liftNeeded);
    next.isSet = lock.isSet.with(pin, true);
    next.tone = "ok";
    const setPinCount = countSetPins(next);
    if (setPinCount === PIN_COUNT) {
      const seconds = Math.max(1, Math.round((now - (next.firstMoveAt ?? now)) / 1000));
      const oversetNote = lock.oversets ? `, with ${pluralize(lock.oversets, "overset")}` : "";
      next.isOpen = true;
      next.message = `Open! Picked in ${seconds} s${oversetNote}. The plug turns.`;
    } else {
      next.message = `Click. Pin ${pin + 1} is set (${setPinCount}/${PIN_COUNT}). Find the next one that binds.`;
    }
  } else if (lift > liftNeeded + SET_TOLERANCE) {
    next.lifts = lock.lifts.with(pin, liftNeeded + SET_TOLERANCE + OVERSET_JUMP);
    next.oversetPin = pin;
    next.oversets = lock.oversets + 1;
    next.message = `Overset. Pin ${pin + 1} jumped past the shear line. Release tension to drop the pins and go again.`;
    next.tone = "warn";
  }
  return next;
}

export const releasePin = (lock: LockState, pin: number): LockState =>
  lock.isSet[pin] || lock.oversetPin === pin ? lock : { ...lock, lifts: lock.lifts.with(pin, 0) };

export function toggleTension(lock: LockState): LockState {
  if (lock.isOpen) return lock;
  if (!lock.hasTension) {
    return {
      ...lock,
      hasTension: true,
      message: "Tension on. Push each pin and feel for the stiff one.",
      tone: "info",
    };
  }

  const hadProgress = lock.oversetPin !== null || lock.isSet.some(Boolean);
  return {
    ...lock,
    hasTension: false,
    lifts: Array<number>(PIN_COUNT).fill(0),
    isSet: Array<boolean>(PIN_COUNT).fill(false),
    oversetPin: null,
    message: hadProgress
      ? "Tension released: every pin dropped. You know the lock a little better now. Go again."
      : "Tension released.",
    tone: "info",
  };
}
