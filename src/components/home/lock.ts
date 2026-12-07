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
const BINDING_PIN_STIFFNESS = 0.45; // how much of your push the binding pin follows
const SMALLEST_LIFT_NEEDED = 16;
const LARGEST_LIFT_NEEDED = 38;
const OVERSET_JUMP_BEYOND_TOLERANCE = 3;

type MessageTone = "info" | "ok" | "warn";

export type LockState = {
  liftNeededToSet: number[]; // per pin: the lift that puts its gap exactly on the shear line
  bindingOrder: number[]; // the order in which the pins bind
  liftByPin: number[];
  isPinSet: boolean[];
  oversetPin: number | null; // the pin that went too far, if any
  isTensionApplied: boolean;
  isOpen: boolean;
  oversetCount: number;
  firstMoveAt: number | null; // performance.now() of the first push, to time the pick
  message: string;
  messageTone: MessageTone;
};

const HINT =
  "Tension is on. Lift the pins: one of them moves stiffly, and that is the binding pin. Raise it until it clicks.";

/** Pins are counted from 0 in the code and from 1 on screen. */
export const pinNumberOf = (pinIndex: number) => pinIndex + 1;
export const clamp = (value: number, lowest: number, highest: number) => Math.min(highest, Math.max(lowest, value));
export const countSetPins = (lock: LockState) => lock.isPinSet.filter(Boolean).length;
const pluralize = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** A fresh lock: random heights, random binding order, tension already on. */
export function createLock(random = Math.random): LockState {
  // Shuffled by sorting the pins on a random key.
  const bindingOrder = Array.from({ length: PIN_COUNT }, (_, pinIndex) => ({ pinIndex, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map(({ pinIndex }) => pinIndex);
  return {
    liftNeededToSet: Array.from(
      { length: PIN_COUNT },
      () => SMALLEST_LIFT_NEEDED + Math.round(random() * (LARGEST_LIFT_NEEDED - SMALLEST_LIFT_NEEDED)),
    ),
    bindingOrder,
    liftByPin: Array<number>(PIN_COUNT).fill(0),
    isPinSet: Array<boolean>(PIN_COUNT).fill(false),
    oversetPin: null,
    isTensionApplied: true,
    isOpen: false,
    oversetCount: 0,
    firstMoveAt: null,
    message: HINT,
    messageTone: "info",
  };
}

/** The pin the plug is binding on right now: only exists under tension. */
export const getBindingPin = (lock: LockState) =>
  lock.isTensionApplied && !lock.isOpen ? lock.bindingOrder.find((pinIndex) => !lock.isPinSet[pinIndex]) : undefined;

/** Pushes a pin up (or down, with a negative amount). The binding pin follows only part of the push: that is what makes it feel stiff. */
export function liftPin(lock: LockState, pinIndex: number, amount: number, now: number): LockState {
  const currentLift = lock.liftByPin[pinIndex];
  const liftNeeded = lock.liftNeededToSet[pinIndex];
  if (currentLift === undefined || liftNeeded === undefined) return lock; // not a pin of this lock
  if (lock.isOpen || lock.isPinSet[pinIndex] || lock.oversetPin === pinIndex) return lock;

  const isBinding = getBindingPin(lock) === pinIndex;
  const lift = clamp(currentLift + amount * (isBinding ? BINDING_PIN_STIFFNESS : 1), 0, MAX_LIFT);
  const afterPush: LockState = {
    ...lock,
    firstMoveAt: lock.firstMoveAt ?? now,
    liftByPin: lock.liftByPin.with(pinIndex, lift),
  };
  if (!isBinding) return afterPush;

  const pinNumber = pinNumberOf(pinIndex);

  if (Math.abs(lift - liftNeeded) <= SET_TOLERANCE) {
    afterPush.liftByPin = lock.liftByPin.with(pinIndex, liftNeeded);
    afterPush.isPinSet = lock.isPinSet.with(pinIndex, true);
    afterPush.messageTone = "ok";
    const setPinCount = countSetPins(afterPush);
    if (setPinCount === PIN_COUNT) {
      const secondsToPick = Math.max(1, Math.round((now - (afterPush.firstMoveAt ?? now)) / 1000));
      const oversetNote = lock.oversetCount ? `, with ${pluralize(lock.oversetCount, "overset")}` : "";
      afterPush.isOpen = true;
      afterPush.message = `Open! Picked in ${secondsToPick} s${oversetNote}. The plug turns.`;
    } else {
      afterPush.message = `Click. Pin ${pinNumber} is set (${setPinCount}/${PIN_COUNT}). Find the next one that binds.`;
    }
  } else if (lift > liftNeeded + SET_TOLERANCE) {
    afterPush.liftByPin = lock.liftByPin.with(pinIndex, liftNeeded + SET_TOLERANCE + OVERSET_JUMP_BEYOND_TOLERANCE);
    afterPush.oversetPin = pinIndex;
    afterPush.oversetCount = lock.oversetCount + 1;
    afterPush.message = `Overset. Pin ${pinNumber} jumped past the shear line. Release tension to drop the pins and go again.`;
    afterPush.messageTone = "warn";
  }
  return afterPush;
}

/** Lets go of a pin: it springs back down, unless it is already set. */
export const releasePin = (lock: LockState, pinIndex: number): LockState =>
  lock.isPinSet[pinIndex] || lock.oversetPin === pinIndex
    ? lock
    : { ...lock, liftByPin: lock.liftByPin.with(pinIndex, 0) };

export function toggleTension(lock: LockState): LockState {
  if (lock.isOpen) return lock;
  if (!lock.isTensionApplied) {
    return {
      ...lock,
      isTensionApplied: true,
      message: "Tension on. Push each pin and feel for the stiff one.",
      messageTone: "info",
    };
  }

  const hadProgress = lock.oversetPin !== null || lock.isPinSet.some(Boolean);
  return {
    ...lock,
    isTensionApplied: false,
    liftByPin: Array<number>(PIN_COUNT).fill(0),
    isPinSet: Array<boolean>(PIN_COUNT).fill(false),
    oversetPin: null,
    message: hadProgress
      ? "Tension released: every pin dropped. You know the lock a little better now. Go again."
      : "Tension released.",
    messageTone: "info",
  };
}
