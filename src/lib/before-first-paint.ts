export const THEME_STORAGE_KEY = "theme";

/**
 * Runs as an inline script in the <head> (see layout.tsx), before the first paint. It is sent as text, so it
 * cannot use anything defined outside of it.
 *
 * It applies the saved theme, so the page doesn't flash the other one, and marks the page "preplay" to hide
 * the Network trace until its animation starts. Readers who reduce motion get the finished trace at once.
 */
function beforeFirstPaint(storageKey: string) {
  const root = document.documentElement;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch {
    // Storage can be blocked: the page then simply follows the system theme.
  }

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("preplay");
}

export const beforeFirstPaintScript = `(${beforeFirstPaint.toString()})(${JSON.stringify(THEME_STORAGE_KEY)})`;
