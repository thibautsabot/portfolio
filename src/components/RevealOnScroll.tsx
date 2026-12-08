"use client";

import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from "react";

type RevealOnScrollProps = {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
};

/**
 * An <ol> whose items draw themselves in as they scroll into view. It only marks things: the list gets
 * data-armed once the script runs, and each item gets data-revealed once it is on screen. The stylesheet decides
 * what that looks like (see WorkGraph.module.css). Before the script runs, with reduced motion, or without
 * JavaScript, nothing is marked and the finished list is shown.
 */
export function RevealOnScroll({ className, style, children }: RevealOnScrollProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const [isArmed, setIsArmed] = useState(false);
  const [revealedItems, setRevealedItems] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    const list = listRef.current;
    if (!list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    setIsArmed(true);
    const items = [...list.children];
    const observer = new IntersectionObserver(
      (entries) => {
        const enteredIndexes = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => items.indexOf(entry.target));
        if (enteredIndexes.length === 0) return;
        entries.forEach((entry) => entry.isIntersecting && observer.unobserve(entry.target));
        setRevealedItems((previous) => new Set([...previous, ...enteredIndexes]));
      },
      { rootMargin: "0px 0px -10% 0px" }, // a little inside the screen, so the drawing is seen
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <ol ref={listRef} className={className} style={style} data-armed={isArmed || undefined}>
      {Children.map(children, (child, index) =>
        isValidElement<Record<string, unknown>>(child)
          ? cloneElement(child, { "data-revealed": revealedItems.has(index) || undefined })
          : child,
      )}
    </ol>
  );
}
