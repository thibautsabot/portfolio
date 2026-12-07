import type { CSSProperties } from "react";

/** Inline style that also accepts CSS custom properties, e.g. { "--i": 3 }. */
export type CSSVars = CSSProperties & { [name: `--${string}`]: string | number };

/**
 * Pass data to a stylesheet. Components never set layout or colour inline: they hand numbers to CSS as custom
 * properties (style={vars({ "--row": 3 })}) and the stylesheet decides what they mean.
 */
export const vars = (cssVariables: CSSVars): CSSProperties => cssVariables;
