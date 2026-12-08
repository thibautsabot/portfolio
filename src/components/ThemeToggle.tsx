"use client";

import { useEffect } from "react";
import { THEME_STORAGE_KEY } from "@/lib/before-first-paint";
import { theme } from "@/lib/theme";
import styles from "./ThemeToggle.module.css";

// The theme-color meta tags only know the system theme, so a saved or toggled theme overrides both of them.
const setThemeColor = (name: "light" | "dark") =>
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", theme[name].bg));

// Until the toggle is used, the theme follows the system (see tokens.css).
export function ThemeToggle() {
  useEffect(() => {
    const saved = document.documentElement.dataset.theme;
    if (saved === "light" || saved === "dark") setThemeColor(saved);
  }, []);

  const toggle = () => {
    const root = document.documentElement;
    const dark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;
    const next = dark ? "light" : "dark";
    root.dataset.theme = next;
    setThemeColor(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage can be blocked; the choice then lasts until the page is closed.
    }
  };

  return (
    <div className={styles.topbar}>
      <button type="button" className={styles.toggle} onClick={toggle} aria-label="Switch between light and dark theme">
        <svg className={styles.moon} viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
        <svg className={styles.sun} viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
