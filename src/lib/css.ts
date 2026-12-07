import type { CSSProperties } from "react";

/** Inline style that also accepts CSS custom properties, e.g. style={{ "--i": 3 }}, without a type assertion. */
export type CSSVars = CSSProperties & { [name: `--${string}`]: string | number };
