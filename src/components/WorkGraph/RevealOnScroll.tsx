"use client";

import { useEffect, useRef } from "react";

type RevealOnScrollProps = {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/**
 * An <ol> whose items draw themselves in as they scroll into view. It only marks things: the list gets
 * data-armed once the script runs, and each item gets data-revealed once it is on screen. The CSS decides
 * what that looks like. Before the script runs, with reduced motion, or without
 * JavaScript, nothing is marked and the finished list is shown.
 */
export function RevealOnScroll({ className, style, children }: RevealOnScrollProps) {
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    list.setAttribute("data-armed", "");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.setAttribute("data-revealed", "");
          observer.unobserve(entry.target);
        }),
      { rootMargin: "0px 0px -10% 0px" }, // a little inside the screen, so the drawing is seen
    );
    [...list.children].forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <ol ref={listRef} className={className} style={style}>
      {children}
    </ol>
  );
}
