import dynamic from "next/dynamic";
import { cx } from "@/lib/css";
import styles from "./Console.module.css";

// Chess is the default tab, so it ships with the page. The others are lazy and prefetch when their tab is
// hovered or focused.
export const loadLockPick = () => import("./tabs/LockPick/LockPick");
export const loadHookDemo = () => import("./tabs/HookDemo/HookDemo");
export const loadLights = () => import("./tabs/SmartHomeLights/SmartHomeLights");
export const loadPiano = () => import("./tabs/Piano/Piano");

function Skeleton({ shape }: { shape: "lock" | "hook" | "lights" | "piano" }) {
  return (
    <div className={cx(styles.skeleton, styles[shape])}>
      <span className="sr-only">Loading…</span>
      <div className={styles.shapes} aria-hidden="true">
        {shape === "hook" ? (
          <div className={styles.pair}>
            <span className={styles.block} />
            <span className={styles.block} />
          </div>
        ) : (
          <span className={styles.block} />
        )}
        {(shape === "lock" || shape === "piano") && <span className={styles.controls} />}
        <div className={styles.lines}>
          <span className={styles.line} />
          {shape === "lock" && <span className={styles.line} />}
          <span className={cx(styles.line, styles.short)} />
        </div>
      </div>
    </div>
  );
}

export const LockPick = dynamic(() => loadLockPick().then((module) => module.LockPick), {
  ssr: false,
  loading: () => <Skeleton shape="lock" />,
});
export const HookDemo = dynamic(() => loadHookDemo().then((module) => module.HookDemo), {
  ssr: false,
  loading: () => <Skeleton shape="hook" />,
});
export const SmartHomeLights = dynamic(() => loadLights().then((module) => module.SmartHomeLights), {
  ssr: false,
  loading: () => <Skeleton shape="lights" />,
});
export const Piano = dynamic(() => loadPiano().then((module) => module.Piano), {
  ssr: false,
  loading: () => <Skeleton shape="piano" />,
});
