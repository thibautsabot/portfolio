import type { CSSProperties } from "react";

/** Inline style that also accepts CSS custom properties, e.g. { "--i": 3 }. */
type CSSVars = CSSProperties & { [name: `--${string}`]: string | number };

// Components never set layout or colour inline: they hand numbers and token names to CSS as custom properties,
// and the stylesheet decides what they mean.
export const vars = (variables: CSSVars): CSSProperties => variables;

export const cx = (...classNames: (string | false | null | undefined)[]) => classNames.filter(Boolean).join(" ");
