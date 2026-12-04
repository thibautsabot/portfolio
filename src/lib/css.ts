import type { CSSProperties } from "react";

/** Inline style that also accepts CSS custom properties, e.g. { "--i": 3 }. */
type CSSVars = CSSProperties & { [name: `--${string}`]: string | number };

// Keep layout and colour out of inline styles, pass numbers and let the stylesheet use them.
export const vars = (variables: CSSVars): CSSProperties => variables;

export const cx = (...classNames: (string | false | null | undefined)[]) => classNames.filter(Boolean).join(" ");
