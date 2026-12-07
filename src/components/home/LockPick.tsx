"use client";

import { useRef, useState } from "react";
import styles from "./LockPick.module.css";

/**
 * A pin tumbler lock you can pick, with the real rules:
 * - Without tension the pins just spring back (it starts on: release it to see).
 * - With tension the plug binds on one pin at a time, in a random order. That pin moves stiffly.
 * - Lift the binding pin until the gap between its two halves reaches the shear line and it sets with a click.
 *   Lift too far and it oversets: release tension to drop every pin and start again.
 * - Set all five pins and the plug turns.
 */

const PINS = 5;
const VIEW_W = 392;
const FRONT = { x: 356, y: 100 }; // centre of the front view of the plug
const pinX = (i: number) => 52 + i * 52;
const SHEAR = 78; // y of the shear line
const TOP = 12; // top of the pin chambers
const KEY_BOTTOM = 152; // where the key pins rest
const DRIVER = 26; // length of a driver pin
const MAX_LIFT = 56;
const TOLERANCE = 4.5; // how far from the shear line still counts as set
const STIFF = 0.45; // how much of your push the binding pin follows
const STEP = 2.5; // keyboard step

type Tone = "info" | "ok" | "warn";
type Game = {
  depth: number[]; // the lift each pin needs
  order: number[]; // the order in which the pins bind
  lifts: number[];
  set: boolean[];
  stuck: number | null; // the pin that was overset, if any
  tension: boolean;
  done: boolean;
  oversets: number;
  startedAt: number | null;
  message: string;
  tone: Tone;
};

const HINT = "Tension is on. Lift the pins: one of them moves stiffly, and that is the binding pin. Raise it until it clicks.";

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const setCount = (g: Game) => g.set.filter(Boolean).length;

function newGame(): Game {
  const order = Array.from({ length: PINS }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    depth: Array.from({ length: PINS }, () => 16 + Math.round(Math.random() * 22)),
    order,
    lifts: Array<number>(PINS).fill(0),
    set: Array<boolean>(PINS).fill(false),
    stuck: null,
    tension: true,
    done: false,
    oversets: 0,
    startedAt: null,
    message: HINT,
    tone: "info",
  };
}

/** The pin the plug is binding on right now: only exists under tension. */
const bindingPin = (g: Game) => (g.tension && !g.done ? g.order.find((i) => !g.set[i]) : undefined);

/** Push pin i by `delta` lift units. The binding pin follows only part of the push, which is what makes it feel stiff. */
function nudge(g: Game, i: number, delta: number, now: number): Game {
  if (g.done || g.set[i] || g.stuck === i) return g;
  const binding = bindingPin(g);
  const lift = clamp(g.lifts[i] + delta * (binding === i ? STIFF : 1), 0, MAX_LIFT);
  const next: Game = { ...g, startedAt: g.startedAt ?? now, lifts: g.lifts.with(i, lift) };
  if (binding !== i) return next;

  const need = g.depth[i];
  if (Math.abs(lift - need) <= TOLERANCE) {
    next.lifts = g.lifts.with(i, need);
    next.set = g.set.with(i, true);
    const count = setCount(next);
    if (count === PINS) {
      const seconds = Math.max(1, Math.round((now - (next.startedAt ?? now)) / 1000));
      const slips = g.oversets ? `, with ${g.oversets} overset${g.oversets === 1 ? "" : "s"}` : "";
      next.done = true;
      next.message = `Open! Picked in ${seconds} s${slips}. The plug turns.`;
      next.tone = "ok";
    } else {
      next.message = `Click. Pin ${i + 1} is set (${count}/${PINS}). Find the next one that binds.`;
      next.tone = "ok";
    }
  } else if (lift > need + TOLERANCE) {
    next.lifts = g.lifts.with(i, need + TOLERANCE + 3);
    next.stuck = i;
    next.oversets = g.oversets + 1;
    next.message = `Overset. Pin ${i + 1} jumped past the shear line. Release tension to drop the pins and go again.`;
    next.tone = "warn";
  }
  return next;
}

/** Let go of a pin: it springs back down unless it is already set. */
const letGo = (g: Game, i: number): Game => (g.set[i] || g.stuck === i ? g : { ...g, lifts: g.lifts.with(i, 0) });

function toggleTension(g: Game): Game {
  if (g.done) return g;
  if (!g.tension) return { ...g, tension: true, message: "Tension on. Push each pin and feel for the stiff one.", tone: "info" };
  const hadProgress = g.stuck !== null || g.set.some(Boolean);
  return {
    ...g,
    tension: false,
    lifts: Array<number>(PINS).fill(0),
    set: Array<boolean>(PINS).fill(false),
    stuck: null,
    message: hadProgress ? "Tension released: every pin dropped. You know the lock a little better now. Go again." : "Tension released.",
    tone: "info",
  };
}

/** Zig-zag spring between two heights. */
function spring(x: number, y0: number, y1: number) {
  const coils = 7;
  const step = (y1 - y0) / coils;
  return `M${x} ${y0}` + Array.from({ length: coils }, (_, k) => `L${x + (k % 2 === 0 ? 6 : -6)} ${(y0 + step * (k + 0.5)).toFixed(1)}`).join("") + `L${x} ${y1.toFixed(1)}`;
}

export function LockPick() {
  const [g, setG] = useState<Game>(newGame);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ i: number; y: number; scale: number } | null>(null);

  const push = (i: number, delta: number) => {
    const now = performance.now();
    setG((prev) => nudge(prev, i, delta, now));
  };

  const onPointerDown = (i: number) => (e: React.PointerEvent<SVGGElement>) => {
    const width = svg.current?.getBoundingClientRect().width ?? VIEW_W;
    drag.current = { i, y: e.clientY, scale: width / VIEW_W };
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (i: number) => (e: React.PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d || d.i !== i) return;
    const delta = (d.y - e.clientY) / d.scale;
    d.y = e.clientY;
    push(i, delta);
  };
  const onPointerUp = (i: number) => () => {
    if (drag.current?.i !== i) return;
    drag.current = null;
    setG((prev) => letGo(prev, i));
  };
  const onKeyDown = (i: number) => (e: React.KeyboardEvent<SVGGElement>) => {
    switch (e.key) {
      case "ArrowUp":
        push(i, STEP);
        break;
      case "ArrowDown":
        push(i, -STEP);
        break;
      case "Home":
      case "Escape":
        setG((prev) => letGo(prev, i));
        break;
      case "ArrowLeft":
      case "ArrowRight": {
        const j = clamp(i + (e.key === "ArrowRight" ? 1 : -1), 0, PINS - 1);
        svg.current?.querySelector<SVGGElement>(`[data-pin="${j}"]`)?.focus();
        break;
      }
      case "t":
      case "T":
        setG(toggleTension);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const binding = bindingPin(g);
  const count = setCount(g);
  const angle = g.done ? 90 : g.tension ? 4 + count * 3 : 0;

  return (
    <div className={styles.demo}>
      <svg ref={svg} className={styles.lock} viewBox={`0 0 ${VIEW_W} 200`} role="group" aria-label="Pin tumbler lock with five pins">
        <rect className={styles.housing} x="6" y="4" width="316" height={SHEAR - 4} rx="6" />
        <rect className={styles.plug} x="6" y={SHEAR} width="316" height="112" rx="6" />
        <rect className={styles.keyway} x="6" y={KEY_BOTTOM} width="316" height="30" />

        {Array.from({ length: PINS }, (_, i) => {
          const x = pinX(i);
          const lift = g.lifts[i];
          const gap = SHEAR + g.depth[i]; // y of the gap between key pin and driver pin at rest
          const state = g.set[i] ? styles.isSet : g.stuck === i ? styles.isStuck : "";
          const pct = Math.round((lift / MAX_LIFT) * 100);
          return (
            <g
              key={i}
              data-pin={i}
              className={`${styles.pin} ${state}`}
              role="slider"
              tabIndex={0}
              aria-orientation="vertical"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-valuetext={g.set[i] ? "set" : g.stuck === i ? "overset" : `${pct}%`}
              aria-label={`Pin ${i + 1}`}
              onPointerDown={onPointerDown(i)}
              onPointerMove={onPointerMove(i)}
              onPointerUp={onPointerUp(i)}
              onPointerCancel={onPointerUp(i)}
              onKeyDown={onKeyDown(i)}
            >
              <rect className={styles.chamber} x={x - 11} y={TOP} width="22" height={KEY_BOTTOM - TOP} rx="3" />
              <path className={styles.spring} d={spring(x, TOP + 2, gap - DRIVER - lift)} />
              <g className={styles.stack} style={{ transform: `translateY(${-lift}px)` }}>
                <rect className={styles.driver} x={x - 8} y={gap - DRIVER} width="16" height={DRIVER} rx="2" />
                <path className={styles.keyPin} d={`M${x - 8} ${gap}H${x + 8}V${KEY_BOTTOM - 7}L${x} ${KEY_BOTTOM}L${x - 8} ${KEY_BOTTOM - 7}Z`} />
              </g>
              <rect className={styles.hit} x={x - 20} y={SHEAR - 14} width="40" height="112" />
              <rect className={styles.tag} x={x - 10} y="163" width="20" height="17" rx="4" />
              <text className={styles.label} x={x} y="176" textAnchor="middle" aria-hidden="true">
                {i + 1}
              </text>
            </g>
          );
        })}

        <line className={styles.shear} x1="6" x2="322" y1={SHEAR} y2={SHEAR} />

        <g aria-hidden="true">
          <circle className={styles.frontHousing} cx={FRONT.x} cy={FRONT.y} r="32" />
          <circle className={styles.frontPlug} cx={FRONT.x} cy={FRONT.y} r="25" />
          <g className={styles.turn} style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${FRONT.x}px ${FRONT.y}px` }}>
            <circle className={styles.hole} cx={FRONT.x} cy={FRONT.y - 9} r="5" />
            <rect className={styles.hole} x={FRONT.x - 3} y={FRONT.y - 9} width="6" height="20" />
            <path className={styles.marker} d={`M${FRONT.x} ${FRONT.y - 25}v5`} />
          </g>
        </g>
      </svg>

      <div className={styles.controls}>
        <button type="button" className={styles.button} aria-pressed={g.tension} onClick={() => setG(toggleTension)} disabled={g.done}>
          {g.tension ? "Release tension" : "Apply tension"}
        </button>
        <button type="button" className={styles.button} onClick={() => setG(newGame())}>
          New lock
        </button>
        <span className={styles.count}>
          Pins set {count}/{PINS}
          {binding !== undefined && <span className="sr-only">. Pin {binding + 1} is binding.</span>}
        </span>
      </div>
      <p className={`${styles.status} ${styles[g.tone]}`} aria-live="polite">
        {g.message}
      </p>
      <p className={styles.note}>Drag a pin up, or focus one and use ↑ ↓. ← → move between pins and T toggles tension. The dashed line is the shear line.</p>
    </div>
  );
}
