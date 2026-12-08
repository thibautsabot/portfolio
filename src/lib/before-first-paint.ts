export const THEME_STORAGE_KEY = "theme";

/**
 * Inlined in <head> by layout.tsx and serialized with toString(), so it can't close over anything.
 *
 * Two jobs: apply the saved theme before paint (no flash), and add "preplay" so the Network trace stays hidden
 * until it animates. Reduced motion skips that and shows the finished trace.
 */
function beforeFirstPaint(storageKey: string) {
  const root = document.documentElement;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch {
    // localStorage can throw (blocked storage). Then we just follow the OS.
  }

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("preplay");
}

export const beforeFirstPaintScript = `(${beforeFirstPaint.toString()})(${JSON.stringify(THEME_STORAGE_KEY)})`;
