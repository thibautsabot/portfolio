"use client";

import { useEffect, useState } from "react";
import { cx } from "@/lib/css";
import styles from "./Vitals.module.css";

type LayoutShiftEntry = PerformanceEntry & { value: number; hadRecentInput: boolean };
const isLayoutShift = (entry: PerformanceEntry): entry is LayoutShiftEntry =>
  "value" in entry && "hadRecentInput" in entry;

type WebVitals = {
  ttfb?: number;
  fcp?: number;
  lcp?: number;
  cls?: number;
};

type Rating = "good" | "ok" | "poor" | "";

// Google's Core Web Vitals thresholds: up to `good` is good, up to `poor` needs improvement.
const rate = (value: number | undefined, good: number, poor: number): Rating => {
  if (value === undefined) return "";
  if (value <= good) return "good";
  return value <= poor ? "ok" : "poor";
};

const formatDuration = (milliseconds: number) =>
  milliseconds >= 1000 ? `${(milliseconds / 1000).toFixed(2)} s` : `${Math.round(milliseconds)} ms`;

export function Vitals() {
  const [vitals, setVitals] = useState<WebVitals>({ cls: 0 });

  useEffect(() => {
    const observers: PerformanceObserver[] = [];

    const observe = (entryType: string, onEntries: (entries: PerformanceEntryList) => void) => {
      try {
        const observer = new PerformanceObserver((list) => onEntries(list.getEntries()));
        observer.observe({ type: entryType, buffered: true });
        observers.push(observer);
      } catch {
        // not supported in this browser
      }
    };

    observe("navigation", (entries) => {
      const navigation = entries.find(
        (entry): entry is PerformanceNavigationTiming => entry instanceof PerformanceNavigationTiming,
      );
      if (navigation) setVitals((previous) => ({ ...previous, ttfb: navigation.responseStart }));
    });

    observe("paint", (entries) => {
      const fcp = entries.find((entry) => entry.name === "first-contentful-paint");
      if (fcp) setVitals((previous) => ({ ...previous, fcp: fcp.startTime }));
    });

    observe("largest-contentful-paint", (entries) => {
      const latest = entries[entries.length - 1];
      if (latest) setVitals((previous) => ({ ...previous, lcp: latest.startTime }));
    });

    let cls = 0;
    observe("layout-shift", (entries) => {
      for (const entry of entries) {
        // Shifts right after a click or a key press are expected, so they do not count.
        if (isLayoutShift(entry) && !entry.hadRecentInput) cls += entry.value;
      }
      setVitals((previous) => ({ ...previous, cls }));
    });

    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  const metrics = [
    {
      label: "TTFB",
      value: vitals.ttfb,
      format: formatDuration,
      rating: rate(vitals.ttfb, 800, 1800),
    },
    {
      label: "FCP",
      value: vitals.fcp,
      format: formatDuration,
      rating: rate(vitals.fcp, 1800, 3000),
    },
    {
      label: "LCP",
      value: vitals.lcp,
      format: formatDuration,
      rating: rate(vitals.lcp, 2500, 4000),
    },
    {
      label: "CLS",
      value: vitals.cls,
      format: (score: number) => score.toFixed(3),
      rating: rate(vitals.cls, 0.1, 0.25),
    },
  ];

  return (
    <div className={styles.vitals}>
      <dl>
        {metrics.map((metric) => (
          <div key={metric.label} className={cx(styles.vital, styles[metric.rating])}>
            <dt>{metric.label}</dt>
            <dd>{metric.value === undefined ? "…" : metric.format(metric.value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
