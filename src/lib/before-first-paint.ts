/** The localStorage key under which the theme toggle saves the reader's choice. */
export const THEME_STORAGE_KEY = "theme";

/**
 * Runs in the browser before the first paint, as an inline script in the <head> (see layout.tsx), so it has to be
 * self-contained: it is sent as text and cannot use anything defined outside of it.
 *
 * 1. Apply the theme the reader chose last time, so the page does not flash the other one. Without a saved choice
 *    the stylesheet follows the system theme.
 * 2. Mark the page as "preplay", which hides the Network trace until its animation starts (see NetworkPanel.module.css).
 *    Not done when motion is reduced, so those readers get the finished trace at once.
 */
function beforeFirstPaint(themeStorageKey: string) {
  const root = document.documentElement;

  try {
    const savedTheme = localStorage.getItem(themeStorageKey);
    if (savedTheme === "light" || savedTheme === "dark") root.dataset.theme = savedTheme;
  } catch {
    // Storage can be blocked: the page then simply follows the system theme.
  }

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("preplay");
}

export const beforeFirstPaintScript = `(${beforeFirstPaint.toString()})(${JSON.stringify(THEME_STORAGE_KEY)})`;
