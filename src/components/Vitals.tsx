"use client";

import { useSyncExternalStore } from "react";
import { onCLS, onFCP, onINP, onLCP, onTTFB, type Metric } from "web-vitals";
import { cx } from "@/lib/css";
import styles from "./Vitals.module.css";

type Name = Metric["name"];

// The three Core Web Vitals first, then two earlier milestones of the same load. The entry type tells whether the
// browser can measure it at all: Safari and Firefox lack some of them.
const SHOWN: { name: Name; entryType: string; hint?: string }[] = [
  { name: "LCP", entryType: "largest-contentful-paint" },
  { name: "INP", entryType: "event", hint: "Measured once you click, tap or type" },
  { name: "CLS", entryType: "layout-shift" },
  { name: "FCP", entryType: "paint" },
  { name: "TTFB", entryType: "navigation" },
];

const RATING_LABEL: Record<Metric["rating"], string> = {
  good: "good",
  "needs-improvement": "needs work",
  poor: "poor",
};
const RATING_CLASS: Record<Metric["rating"], string | undefined> = {
  good: styles.good,
  "needs-improvement": styles.ok,
  poor: styles.poor,
};

const format = (name: Name, value: number) => {
  if (name === "CLS") return value.toFixed(3);
  return value >= 1000 ? `${(value / 1000).toFixed(2)} s` : `${Math.round(value)} ms`;
};

// web-vitals listens for the life of the page, so it starts once and the footer subscribes to the latest values.
type Snapshot = { metrics: Partial<Record<Name, Metric>>; supported: ReadonlySet<string> | null };
const SERVER_SNAPSHOT: Snapshot = { metrics: {}, supported: null };
let snapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function startMeasuring() {
  snapshot = { ...snapshot, supported: new Set(PerformanceObserver.supportedEntryTypes) };
  const report = (metric: Metric) => {
    snapshot = { ...snapshot, metrics: { ...snapshot.metrics, [metric.name]: metric } };
    listeners.forEach((listener) => listener());
  };
  const options = { reportAllChanges: true };
  onLCP(report, options);
  onINP(report, options);
  onCLS(report, options);
  onFCP(report, options);
  onTTFB(report, options);
}

function subscribe(listener: () => void) {
  if (!snapshot.supported) startMeasuring();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function Vitals() {
  const { metrics, supported } = useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => SERVER_SNAPSHOT,
  );

  return (
    <div className={styles.vitals}>
      <p className={styles.caption}>Web Vitals of this visit</p>
      <dl>
        {SHOWN.map(({ name, entryType, hint }) => {
          const metric = metrics[name];
          const isUnsupported = supported !== null && !supported.has(entryType);
          return (
            <div key={name} className={cx(styles.vital, metric && RATING_CLASS[metric.rating])}>
              <dt>{name}</dt>
              <dd title={isUnsupported ? "Not measured by this browser" : metric ? undefined : hint}>
                {metric ? (
                  <>
                    {format(name, metric.value)} <span className={styles.rating}>{RATING_LABEL[metric.rating]}</span>
                  </>
                ) : isUnsupported ? (
                  "n/a"
                ) : (
                  "…"
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
