"use client";

import { useEffect, useState } from "react";
import { cx } from "@/lib/css";
import styles from "./Vitals.module.css";

type LayoutShiftEntry = PerformanceEntry & { value: number; hadRecentInput: boolean };
const isLayoutShift = (entry: PerformanceEntry): entry is LayoutShiftEntry =>
  "value" in entry && "hadRecentInput" in entry;

type WebVitals = {
  timeToFirstByte?: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
  cumulativeLayoutShift?: number;
};

type Rating = "good" | "ok" | "poor" | "";

/** The thresholds of Google's Core Web Vitals: up to `good` is good, up to `poor` needs improvement, beyond is poor. */
const rate = (value: number | undefined, good: number, poor: number): Rating => {
  if (value === undefined) return "";
  if (value <= good) return "good";
  return value <= poor ? "ok" : "poor";
};

const formatDuration = (milliseconds: number) =>
  milliseconds >= 1000 ? `${(milliseconds / 1000).toFixed(2)} s` : `${Math.round(milliseconds)} ms`;

/** Real Core Web Vitals for this visit, measured in the reader's browser. */
export function Vitals() {
  const [vitals, setVitals] = useState<WebVitals>({ cumulativeLayoutShift: 0 });

  useEffect(() => {
    const observers: PerformanceObserver[] = [];

    const observe = (entryType: string, onEntries: (entries: PerformanceEntryList) => void) => {
      try {
        const observer = new PerformanceObserver((list) => onEntries(list.getEntries()));
        observer.observe({ type: entryType, buffered: true });
        observers.push(observer);
      } catch {
        // This entry type is not supported in this browser.
      }
    };

    observe("navigation", (entries) => {
      const navigation = entries.find(
        (entry): entry is PerformanceNavigationTiming => entry instanceof PerformanceNavigationTiming,
      );
      if (navigation) setVitals((previous) => ({ ...previous, timeToFirstByte: navigation.responseStart }));
    });

    observe("paint", (entries) => {
      const firstContentfulPaint = entries.find((entry) => entry.name === "first-contentful-paint");
      if (firstContentfulPaint)
        setVitals((previous) => ({ ...previous, firstContentfulPaint: firstContentfulPaint.startTime }));
    });

    observe("largest-contentful-paint", (entries) => {
      const latestCandidate = entries[entries.length - 1];
      if (latestCandidate)
        setVitals((previous) => ({ ...previous, largestContentfulPaint: latestCandidate.startTime }));
    });

    let cumulativeLayoutShift = 0;
    observe("layout-shift", (entries) => {
      for (const entry of entries) {
        // Shifts right after a click or a key press are expected, so they do not count.
        if (isLayoutShift(entry) && !entry.hadRecentInput) cumulativeLayoutShift += entry.value;
      }
      setVitals((previous) => ({ ...previous, cumulativeLayoutShift }));
    });

    return () => observers.forEach((observer) => observer.disconnect());
  }, []);

  const metrics = [
    {
      label: "TTFB",
      value: vitals.timeToFirstByte,
      format: formatDuration,
      rating: rate(vitals.timeToFirstByte, 800, 1800),
    },
    {
      label: "FCP",
      value: vitals.firstContentfulPaint,
      format: formatDuration,
      rating: rate(vitals.firstContentfulPaint, 1800, 3000),
    },
    {
      label: "LCP",
      value: vitals.largestContentfulPaint,
      format: formatDuration,
      rating: rate(vitals.largestContentfulPaint, 2500, 4000),
    },
    {
      label: "CLS",
      value: vitals.cumulativeLayoutShift,
      format: (score: number) => score.toFixed(3),
      rating: rate(vitals.cumulativeLayoutShift, 0.1, 0.25),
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
