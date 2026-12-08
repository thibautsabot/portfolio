import type { CSSProperties } from "react";

type CSSVars = CSSProperties & { [name: `--${string}`]: string | number };

export const vars = (variables: CSSVars): CSSProperties => variables;

export const cx = (...classNames: (string | false | null | undefined)[]) => classNames.filter(Boolean).join(" ");
