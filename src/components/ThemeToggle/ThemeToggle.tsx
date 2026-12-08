"use client";

import { useEffect } from "react";
import { MoonIcon, SunIcon } from "@/components/Icons";
import { THEME_STORAGE_KEY } from "@/lib/before-first-paint";
import { theme } from "@/lib/theme";
import styles from "./ThemeToggle.module.css";

// one theme-color meta per media query, overwrite both
const setThemeColor = (name: "light" | "dark") =>
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", theme[name].bg));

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
      // throws in some private modes
    }
  };

  return (
    <div className={styles.topbar}>
      <button type="button" className={styles.toggle} onClick={toggle} aria-label="Switch between light and dark theme">
        <MoonIcon className={styles.moon} />
        <SunIcon className={styles.sun} />
      </button>
    </div>
  );
}
