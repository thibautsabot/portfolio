import type { CSSProperties } from "react";

/** Inline style that also accepts CSS custom properties, e.g. { "--i": 3 }. */
export type CSSVars = CSSProperties & { [name: `--${string}`]: string | number };

/**
 * Pass data to a stylesheet. Components never set layout or colour inline: they hand numbers to CSS as custom
 * properties (style={vars({ "--row": 3 })}) and the stylesheet decides what they mean.
 */
export const vars = (cssVariables: CSSVars): CSSProperties => cssVariables;

/** The class names that are set, joined: cx("tab", isOn && "on") is "tab on" or "tab". */
export const cx = (...classNames: (string | false | null | undefined)[]) => classNames.filter(Boolean).join(" ");
