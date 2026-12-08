"use client";

import { useRef, useState } from "react";
import { cx, vars } from "@/lib/css";
import styles from "./LockPick.module.css";
import {
  MAX_LIFT,
  PIN_COUNT,
  clamp,
  countSetPins,
  createLock,
  getBindingPin,
  liftPin,
  releasePin,
  toggleTension,
  type LockState,
} from "./lock";

// Positions are in the units of the SVG's viewBox, with y growing downwards. The rules live in lock.ts.

const VIEWBOX_WIDTH = 392;
const VIEWBOX_HEIGHT = 200;
const PLUG = { x: 356, y: 100 };
const pinX = (pin: number) => 52 + pin * 52;
const SHEAR_Y = 78; // where the plug meets the housing: every pin must be split exactly here
const CHAMBER_TOP = 12;
const KEY_PIN_BOTTOM = 152;
const DRIVER_LENGTH = 26;
const KEY_STEP = 2.5;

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
  const pinRefs = useRef<(SVGGElement | null)[]>([]);
  const dragRef = useRef<{ pin: number; lastY: number; scale: number } | null>(null);

  const pushPin = (pin: number, amount: number) => {
    const now = performance.now();
    setLock((previous) => liftPin(previous, pin, amount, now));
  };

  const handlePointerDown = (pin: number) => (event: React.PointerEvent<SVGGElement>) => {
    const width = svgRef.current?.getBoundingClientRect().width ?? VIEWBOX_WIDTH;
    dragRef.current = {
      pin,
      lastY: event.clientY,
      scale: width / VIEWBOX_WIDTH,
    };
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (pin: number) => (event: React.PointerEvent<SVGGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pin !== pin) return;
    const liftAmount = (drag.lastY - event.clientY) / drag.scale;
    drag.lastY = event.clientY;
    pushPin(pin, liftAmount);
  };

  const handlePointerUp = (pin: number) => () => {
    if (dragRef.current?.pin !== pin) return;
    dragRef.current = null;
    setLock((previous) => releasePin(previous, pin));
  };

  const handleKeyDown = (pin: number) => (event: React.KeyboardEvent<SVGGElement>) => {
    switch (event.key) {
      case "ArrowUp":
        pushPin(pin, KEY_STEP);
        break;
      case "ArrowDown":
        pushPin(pin, -KEY_STEP);
        break;
      case "Home":
      case "Escape":
        setLock((previous) => releasePin(previous, pin));
        break;
      case "ArrowLeft":
      case "ArrowRight": {
        const neighbourIndex = clamp(pin + (event.key === "ArrowRight" ? 1 : -1), 0, PIN_COUNT - 1);
        pinRefs.current[neighbourIndex]?.focus();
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
  const plugAngle = lock.isOpen ? 90 : lock.hasTension ? 4 + setPinCount * 3 : 0; // a little give with every pin set

  return (
    <div className={styles.demo}>
      <svg
        ref={svgRef}
        className={styles.lock}
        viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
        role="group"
        aria-label="Pin tumbler lock with five pins"
      >
        <rect className={styles.housing} x="6" y="4" width="316" height={SHEAR_Y - 4} rx="6" />
        <rect className={styles.plug} x="6" y={SHEAR_Y} width="316" height="112" rx="6" />
        <rect className={styles.keyway} x="6" y={KEY_PIN_BOTTOM} width="316" height="30" />

        {lock.liftToSet.map((liftNeeded, pin) => {
          const centerX = pinX(pin);
          const lift = lock.lifts[pin] ?? 0;
          const gapY = SHEAR_Y + liftNeeded; // between the key pin and the driver pin, before any lift
          const isSet = lock.isSet[pin];
          const isOverset = lock.oversetPin === pin;
          const liftPercent = Math.round((lift / MAX_LIFT) * 100);
          return (
            <g
              key={pin}
              ref={(pinElement) => {
                pinRefs.current[pin] = pinElement;
              }}
              className={cx(styles.pin, isSet && styles.isSet, !isSet && isOverset && styles.isStuck)}
              role="slider"
              tabIndex={0}
              aria-orientation="vertical"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={liftPercent}
              aria-valuetext={isSet ? "set" : isOverset ? "overset" : `${liftPercent}%`}
              aria-label={`Pin ${pin + 1}`}
              onPointerDown={handlePointerDown(pin)}
              onPointerMove={handlePointerMove(pin)}
              onPointerUp={handlePointerUp(pin)}
              onPointerCancel={handlePointerUp(pin)}
              onKeyDown={handleKeyDown(pin)}
            >
              <rect
                className={styles.chamber}
                x={centerX - 11}
                y={CHAMBER_TOP}
                width="22"
                height={KEY_PIN_BOTTOM - CHAMBER_TOP}
                rx="3"
              />
              <path className={styles.spring} d={springPath(centerX, CHAMBER_TOP + 2, gapY - DRIVER_LENGTH - lift)} />
              <g className={styles.stack} style={vars({ "--lift": lift })}>
                <rect
                  className={styles.driver}
                  x={centerX - 8}
                  y={gapY - DRIVER_LENGTH}
                  width="16"
                  height={DRIVER_LENGTH}
                  rx="2"
                />
                <path
                  className={styles.keyPin}
                  d={`M${centerX - 8} ${gapY}H${centerX + 8}V${KEY_PIN_BOTTOM - 7}L${centerX} ${KEY_PIN_BOTTOM}L${centerX - 8} ${KEY_PIN_BOTTOM - 7}Z`}
                />
              </g>
              <rect className={styles.hit} x={centerX - 20} y={SHEAR_Y - 14} width="40" height="112" />
              <rect className={styles.tag} x={centerX - 10} y="163" width="20" height="17" rx="4" />
              <text className={styles.label} x={centerX} y="176" textAnchor="middle" aria-hidden="true">
                {pin + 1}
              </text>
            </g>
          );
        })}

        <line className={styles.shear} x1="6" x2="322" y1={SHEAR_Y} y2={SHEAR_Y} />

        <g aria-hidden="true">
          <circle className={styles.frontHousing} cx={PLUG.x} cy={PLUG.y} r="32" />
          <circle className={styles.frontPlug} cx={PLUG.x} cy={PLUG.y} r="25" />
          <g className={styles.turn} style={vars({ "--angle": plugAngle, "--cx": PLUG.x, "--cy": PLUG.y })}>
            <circle className={styles.hole} cx={PLUG.x} cy={PLUG.y - 9} r="5" />
            <rect className={styles.hole} x={PLUG.x - 3} y={PLUG.y - 9} width="6" height="20" />
            <path className={styles.marker} d={`M${PLUG.x} ${PLUG.y - 25}v5`} />
          </g>
        </g>
      </svg>

      <div className={styles.controls}>
        <button
          type="button"
          className={styles.button}
          aria-pressed={lock.hasTension}
          onClick={() => setLock(toggleTension)}
          disabled={lock.isOpen}
        >
          {lock.hasTension ? "Release tension" : "Apply tension"}
        </button>
        <button type="button" className={styles.button} onClick={() => setLock(createLock())}>
          New lock
        </button>
        <span className={styles.count}>
          Pins set {setPinCount}/{PIN_COUNT}
          {bindingPin !== undefined && <span className="sr-only">. Pin {bindingPin + 1} is binding.</span>}
        </span>
      </div>
      <p className={cx(styles.status, styles[lock.tone])} aria-live="polite">
        {lock.message}
      </p>
      <p className={styles.note}>
        Drag a pin up, or focus one and use ↑ ↓. ← → move between pins and T toggles tension. The dashed line is the
        shear line.
      </p>
    </div>
  );
}
