"use client";

import { useEffect, useState } from "react";

type LayoutShiftEntry = PerformanceEntry & { value: number; hadRecentInput: boolean };
const isLayoutShift = (e: PerformanceEntry): e is LayoutShiftEntry => "value" in e && "hadRecentInput" in e;

type Vitals = { ttfb?: number; fcp?: number; lcp?: number; cls?: number };

const rate = (v: number | undefined, good: number, poor: number) =>
  v === undefined ? "" : v <= good ? "good" : v <= poor ? "ok" : "poor";

/** Real Core Web Vitals for this visit, measured in the reader's browser. */
export default function Vitals() {
  const [v, setV] = useState<Vitals>({ cls: 0 });

  useEffect(() => {
    const observers: PerformanceObserver[] = [];
    const observe = (type: string, cb: (entries: PerformanceEntryList) => void) => {
      try {
        const po = new PerformanceObserver((list) => cb(list.getEntries()));
        po.observe({ type, buffered: true });
        observers.push(po);
      } catch {
        // Entry type not supported in this browser.
      }
    };

    observe("navigation", (es) => {
      const nav = es.find((e): e is PerformanceNavigationTiming => e instanceof PerformanceNavigationTiming);
      if (nav) setV((s) => ({ ...s, ttfb: nav.responseStart }));
    });
    observe("paint", (es) => {
      const e = es.find((x) => x.name === "first-contentful-paint");
      if (e) setV((s) => ({ ...s, fcp: e.startTime }));
    });
    observe("largest-contentful-paint", (es) => {
      const last = es[es.length - 1];
      if (last) setV((s) => ({ ...s, lcp: last.startTime }));
    });
    let cls = 0;
    observe("layout-shift", (es) => {
      for (const e of es) {
        if (isLayoutShift(e) && !e.hadRecentInput) cls += e.value;
      }
      setV((s) => ({ ...s, cls }));
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const items = [
    { label: "TTFB", value: v.ttfb, fmt: ms, r: rate(v.ttfb, 800, 1800) },
    { label: "FCP", value: v.fcp, fmt: ms, r: rate(v.fcp, 1800, 3000) },
    { label: "LCP", value: v.lcp, fmt: ms, r: rate(v.lcp, 2500, 4000) },
    { label: "CLS", value: v.cls, fmt: (n: number) => n.toFixed(3), r: rate(v.cls, 0.1, 0.25) },
  ];

  return (
    <div className="vitals">
      <dl>
        {items.map((i) => (
          <div key={i.label} className={`vital ${i.r}`}>
            <dt>{i.label}</dt>
            <dd>{i.value === undefined ? "…" : i.fmt(i.value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ms(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(2)} s` : `${Math.round(n)} ms`;
}
