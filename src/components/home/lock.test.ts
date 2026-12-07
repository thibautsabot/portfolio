import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { PIN_COUNT, createLock, getBindingPin, liftPin, releasePin, toggleTension, type LockState } from "./lock.ts";

// The same lock every time: Math.random is replaced by a constant.
const newLock = () => createLock(() => 0.5);

/** The pin that binds in this place (0 is the first). */
function nthToBind(lock: LockState, place: number) {
  const pin = lock.bindingOrder[place];
  assert.ok(pin !== undefined, `no pin binds in place ${place}`);
  return pin;
}

/** Small pushes until the pin sets, the way a careful picker would. */
function raiseUntilSet(lock: LockState, pin: number, now = 0) {
  let state = lock;
  for (let push = 0; push < 1000 && !state.isPinSet[pin]; push++) state = liftPin(state, pin, 1, now);
  return state;
}

describe("a new lock", () => {
  test("binds its pins in some order, each exactly once", () => {
    for (const random of [() => 0, () => 0.5, () => 0.999]) {
      const lock = createLock(random);
      assert.deepEqual(
        [...lock.bindingOrder].sort((a, b) => a - b),
        Array.from({ length: PIN_COUNT }, (_, pin) => pin),
      );
    }
  });

  test("needs every pin lifted by 16 to 38 units", () => {
    for (const random of [() => 0, () => 0.999]) {
      for (const lift of createLock(random).liftNeededToSet) assert.ok(lift >= 16 && lift <= 38, `lift ${lift}`);
    }
  });

  test("starts with tension on and nothing set", () => {
    const lock = newLock();
    assert.equal(lock.isTensionApplied, true);
    assert.equal(lock.isOpen, false);
    assert.deepEqual(lock.isPinSet, Array(PIN_COUNT).fill(false));
    assert.equal(getBindingPin(lock), nthToBind(lock, 0));
  });
});

describe("lifting pins", () => {
  test("a pin that is not binding follows the push and never sets", () => {
    const freePin = nthToBind(newLock(), 1);
    const lock = liftPin(newLock(), freePin, 10, 0);
    assert.equal(lock.liftByPin[freePin], 10);
    assert.equal(lock.isPinSet[freePin], false);
  });

  test("the binding pin follows only part of the push", () => {
    const bindingPin = nthToBind(newLock(), 0);
    const lift = liftPin(newLock(), bindingPin, 10, 0).liftByPin[bindingPin];
    assert.ok(lift !== undefined && lift > 0 && lift < 10, `lift ${lift}`);
  });

  test("the binding pin sets at the shear line, and the next pin binds", () => {
    const lock = newLock();
    const [first, second] = [nthToBind(lock, 0), nthToBind(lock, 1)];
    const afterSet = raiseUntilSet(lock, first);
    assert.equal(afterSet.isPinSet[first], true);
    assert.equal(afterSet.liftByPin[first], lock.liftNeededToSet[first]);
    assert.equal(getBindingPin(afterSet), second);
    assert.match(afterSet.message, /^Click\. Pin \d is set \(1\/5\)/);
  });

  test("letting go drops a free pin but not a set one", () => {
    const lock = newLock();
    const [first, second] = [nthToBind(lock, 0), nthToBind(lock, 1)];
    const afterSet = liftPin(raiseUntilSet(lock, first), second, 5, 0);
    const afterRelease = releasePin(releasePin(afterSet, first), second);
    assert.equal(afterRelease.isPinSet[first], true);
    assert.equal(afterRelease.liftByPin[second], 0);
  });

  test("pushing the binding pin too far oversets it, and it stays stuck", () => {
    const pin = nthToBind(newLock(), 0);
    const overset = liftPin(newLock(), pin, 100, 0);
    assert.equal(overset.oversetPin, pin);
    assert.equal(overset.oversetCount, 1);
    assert.equal(overset.messageTone, "warn");
    assert.equal(liftPin(overset, pin, -10, 0), overset);
    assert.equal(releasePin(overset, pin), overset);
  });
});

describe("tension", () => {
  test("releasing it drops every pin and clears an overset", () => {
    const lock = newLock();
    const [first, second] = [nthToBind(lock, 0), nthToBind(lock, 1)];
    const withProgress = liftPin(raiseUntilSet(lock, first), second, 100, 0);
    const released = toggleTension(withProgress);
    assert.equal(released.isTensionApplied, false);
    assert.deepEqual(released.isPinSet, Array(PIN_COUNT).fill(false));
    assert.deepEqual(released.liftByPin, Array(PIN_COUNT).fill(0));
    assert.equal(released.oversetPin, null);
    assert.match(released.message, /every pin dropped/);
  });

  test("says less when there was nothing to drop", () => {
    assert.equal(toggleTension(newLock()).message, "Tension released.");
  });

  test("without it nothing binds, so every pin moves freely", () => {
    const loose = toggleTension(newLock());
    const pin = nthToBind(loose, 0);
    assert.equal(getBindingPin(loose), undefined);
    assert.equal(liftPin(loose, pin, 10, 0).liftByPin[pin], 10);
  });
});

describe("picking the lock", () => {
  test("setting every pin in binding order opens it and reports the time", () => {
    const lock = newLock();
    let state = raiseUntilSet(lock, nthToBind(lock, 0), 0);
    for (const pin of lock.bindingOrder.slice(1)) state = raiseUntilSet(state, pin, 5000);
    assert.equal(state.isOpen, true);
    assert.equal(state.message, "Open! Picked in 5 s. The plug turns.");
  });

  test("mentions the oversets it took", () => {
    const lock = newLock();
    let state = toggleTension(toggleTension(liftPin(lock, nthToBind(lock, 0), 100, 0)));
    for (const pin of lock.bindingOrder) state = raiseUntilSet(state, pin, 0);
    assert.match(state.message, /, with 1 overset\./);
  });

  test("once open, nothing moves and tension stays on", () => {
    const lock = newLock();
    let state = lock;
    for (const pin of lock.bindingOrder) state = raiseUntilSet(state, pin);
    assert.equal(liftPin(state, 0, -10, 0), state);
    assert.equal(toggleTension(state), state);
  });
});
