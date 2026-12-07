"use client";

import { useEffect, useRef, useState } from "react";

/** Marks itself with data-inview the first time it scrolls into view, so CSS can start an animation then. */
export default function InView({
  as: Tag = "div",
  className,
  children,
  ...rest
}: { as?: "div" | "section"; className?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLElement>) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref as React.Ref<HTMLDivElement>} className={className} data-inview={inView || undefined} {...rest}>
      {children}
    </Tag>
  );
}
