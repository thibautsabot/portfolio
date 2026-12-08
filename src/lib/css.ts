import type { CSSProperties } from "react";

/** Inline style that also accepts CSS custom properties, e.g. { "--i": 3 }. */
type CSSVars = CSSProperties & { [name: `--${string}`]: string | number };

// Rule of thumb: no layout or colour in inline styles. Pass numbers and token names as custom properties and
// let the stylesheet decide what to do with them.
export const vars = (variables: CSSVars): CSSProperties => variables;

export const cx = (...classNames: (string | false | null | undefined)[]) => classNames.filter(Boolean).join(" ");
