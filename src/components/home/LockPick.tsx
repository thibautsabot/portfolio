"use client";

import { useRef, useState } from "react";
import { vars } from "@/lib/css";
import styles from "./LockPick.module.css";
import {
  MAX_LIFT,
  PIN_COUNT,
  clamp,
  countSetPins,
  createLock,
  getBindingPin,
  liftPin,
  pinNumberOf,
  releasePin,
  toggleTension,
  type LockState,
} from "./lock";

/**
 * A pin tumbler lock you can pick, with the real rules (see lock.ts).
 *
 * Positions are in the units of the SVG drawing (its viewBox), with y growing downwards.
 */

const VIEWBOX_WIDTH = 392;
const VIEWBOX_HEIGHT = 200;
const PLUG_FRONT_CENTER = { x: 356, y: 100 }; // the lock seen from the front, on the right
const pinCenterX = (pinIndex: number) => 52 + pinIndex * 52;
const SHEAR_LINE_Y = 78; // where the plug meets the housing: every pin must be split exactly here
const CHAMBER_TOP_Y = 12;
const KEY_PIN_BOTTOM_Y = 152; // where the key pins rest
const DRIVER_PIN_LENGTH = 26;
const KEYBOARD_LIFT_STEP = 2.5;

/** The path of a zig-zag spring between two heights. */
function springPath(centerX: number, topY: number, bottomY: number) {
  const coilCount = 7;
  const coilWidth = 6;
  const coilHeight = (bottomY - topY) / coilCount;
  const coils = Array.from({ length: coilCount }, (_, coilIndex) => {
    const x = centerX + (coilIndex % 2 === 0 ? coilWidth : -coilWidth);
    return `L${x} ${(topY + coilHeight * (coilIndex + 0.5)).toFixed(1)}`;
  });
  return `M${centerX} ${topY}${coils.join("")}L${centerX} ${bottomY.toFixed(1)}`;
}

export function LockPick() {
  const [lock, setLock] = useState<LockState>(createLock);
  const svgRef = useRef<SVGSVGElement>(null);
  const pinElements = useRef<(SVGGElement | null)[]>([]);
  const dragRef = useRef<{ pinIndex: number; lastPointerY: number; screenPixelsPerUnit: number } | null>(null);

  const pushPin = (pinIndex: number, amount: number) => {
    const now = performance.now();
    setLock((previous) => liftPin(previous, pinIndex, amount, now));
  };

  const handlePointerDown = (pinIndex: number) => (event: React.PointerEvent<SVGGElement>) => {
    const drawingWidthOnScreen = svgRef.current?.getBoundingClientRect().width ?? VIEWBOX_WIDTH;
    dragRef.current = {
      pinIndex,
      lastPointerY: event.clientY,
      screenPixelsPerUnit: drawingWidthOnScreen / VIEWBOX_WIDTH,
    };
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (pinIndex: number) => (event: React.PointerEvent<SVGGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pinIndex !== pinIndex) return;
    const liftAmount = (drag.lastPointerY - event.clientY) / drag.screenPixelsPerUnit;
    drag.lastPointerY = event.clientY;
    pushPin(pinIndex, liftAmount);
  };

  const handlePointerUp = (pinIndex: number) => () => {
    if (dragRef.current?.pinIndex !== pinIndex) return;
    dragRef.current = null;
    setLock((previous) => releasePin(previous, pinIndex));
  };

  const handleKeyDown = (pinIndex: number) => (event: React.KeyboardEvent<SVGGElement>) => {
    switch (event.key) {
      case "ArrowUp":
        pushPin(pinIndex, KEYBOARD_LIFT_STEP);
        break;
      case "ArrowDown":
        pushPin(pinIndex, -KEYBOARD_LIFT_STEP);
        break;
      case "Home":
      case "Escape":
        setLock((previous) => releasePin(previous, pinIndex));
        break;
      case "ArrowLeft":
      case "ArrowRight": {
        const neighbourIndex = clamp(pinIndex + (event.key === "ArrowRight" ? 1 : -1), 0, PIN_COUNT - 1);
        pinElements.current[neighbourIndex]?.focus();
        break;
      }
      case "t":
      case "T":
        setLock(toggleTension);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const bindingPin = getBindingPin(lock);
  const setPinCount = countSetPins(lock);
  const plugTurnInDegrees = lock.isOpen ? 90 : lock.isTensionApplied ? 4 + setPinCount * 3 : 0; // a little give with every pin set

  return (
    <div className={styles.demo}>
      <svg
        ref={svgRef}
        className={styles.lock}
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        role="group"
        aria-label="Pin tumbler lock with five pins"
      >
        <rect className={styles.housing} x="6" y="4" width="316" height={SHEAR_LINE_Y - 4} rx="6" />
        <rect className={styles.plug} x="6" y={SHEAR_LINE_Y} width="316" height="112" rx="6" />
        <rect className={styles.keyway} x="6" y={KEY_PIN_BOTTOM_Y} width="316" height="30" />

        {Array.from({ length: PIN_COUNT }, (_, pinIndex) => {
          const centerX = pinCenterX(pinIndex);
          const lift = lock.liftByPin[pinIndex];
          const restingGapY = SHEAR_LINE_Y + lock.liftNeededToSet[pinIndex]; // between the key pin and the driver pin, before any lift
          const isSet = lock.isPinSet[pinIndex];
          const isOverset = lock.oversetPin === pinIndex;
          const liftPercent = Math.round((lift / MAX_LIFT) * 100);
          return (
            <g
              key={pinIndex}
              ref={(pinElement) => {
                pinElements.current[pinIndex] = pinElement;
              }}
              className={`${styles.pin} ${isSet ? styles.isSet : isOverset ? styles.isStuck : ""}`}
              role="slider"
              tabIndex={0}
              aria-orientation="vertical"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={liftPercent}
              aria-valuetext={isSet ? "set" : isOverset ? "overset" : `${liftPercent}%`}
              aria-label={`Pin ${pinNumberOf(pinIndex)}`}
              onPointerDown={handlePointerDown(pinIndex)}
              onPointerMove={handlePointerMove(pinIndex)}
              onPointerUp={handlePointerUp(pinIndex)}
              onPointerCancel={handlePointerUp(pinIndex)}
              onKeyDown={handleKeyDown(pinIndex)}
            >
              <rect
                className={styles.chamber}
                x={centerX - 11}
                y={CHAMBER_TOP_Y}
                width="22"
                height={KEY_PIN_BOTTOM_Y - CHAMBER_TOP_Y}
                rx="3"
              />
              <path
                className={styles.spring}
                d={springPath(centerX, CHAMBER_TOP_Y + 2, restingGapY - DRIVER_PIN_LENGTH - lift)}
              />
              <g className={styles.stack} style={vars({ "--lift": lift })}>
                <rect
                  className={styles.driver}
                  x={centerX - 8}
                  y={restingGapY - DRIVER_PIN_LENGTH}
                  width="16"
                  height={DRIVER_PIN_LENGTH}
                  rx="2"
                />
                <path
                  className={styles.keyPin}
                  d={`M${centerX - 8} ${restingGapY}H${centerX + 8}V${KEY_PIN_BOTTOM_Y - 7}L${centerX} ${KEY_PIN_BOTTOM_Y}L${centerX - 8} ${KEY_PIN_BOTTOM_Y - 7}Z`}
                />
              </g>
              <rect className={styles.hit} x={centerX - 20} y={SHEAR_LINE_Y - 14} width="40" height="112" />
              <rect className={styles.tag} x={centerX - 10} y="163" width="20" height="17" rx="4" />
              <text className={styles.label} x={centerX} y="176" textAnchor="middle" aria-hidden="true">
                {pinNumberOf(pinIndex)}
              </text>
            </g>
          );
        })}

        <line className={styles.shear} x1="6" x2="322" y1={SHEAR_LINE_Y} y2={SHEAR_LINE_Y} />

        <g aria-hidden="true">
          <circle className={styles.frontHousing} cx={PLUG_FRONT_CENTER.x} cy={PLUG_FRONT_CENTER.y} r="32" />
          <circle className={styles.frontPlug} cx={PLUG_FRONT_CENTER.x} cy={PLUG_FRONT_CENTER.y} r="25" />
          <g
            className={styles.turn}
            style={vars({ "--angle": plugTurnInDegrees, "--cx": PLUG_FRONT_CENTER.x, "--cy": PLUG_FRONT_CENTER.y })}
          >
            <circle className={styles.hole} cx={PLUG_FRONT_CENTER.x} cy={PLUG_FRONT_CENTER.y - 9} r="5" />
            <rect
              className={styles.hole}
              x={PLUG_FRONT_CENTER.x - 3}
              y={PLUG_FRONT_CENTER.y - 9}
              width="6"
              height="20"
            />
            <path className={styles.marker} d={`M${PLUG_FRONT_CENTER.x} ${PLUG_FRONT_CENTER.y - 25}v5`} />
          </g>
        </g>
      </svg>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          aria-pressed={lock.isTensionApplied}
          onClick={() => setLock(toggleTension)}
          disabled={lock.isOpen}
        >
          {lock.isTensionApplied ? "Release tension" : "Apply tension"}
        </button>
        <button type="button" className={styles.button} onClick={() => setLock(createLock())}>
          New lock
        </button>
        <span className={styles.count}>
          Pins set {setPinCount}/{PIN_COUNT}
          {bindingPin !== undefined && <span className="sr-only">. Pin {pinNumberOf(bindingPin)} is binding.</span>}
        </span>
      </div>
      <p className={`${styles.status} ${styles[lock.messageTone]}`} aria-live="polite">
        {lock.message}
      </p>
      <p className={styles.note}>
        Drag a pin up, or focus one and use ↑ ↓. ← → move between pins and T toggles tension. The dashed line is the
        shear line.
      </p>
    </div>
  );
}
