export const THEME_STORAGE_KEY = "theme";

function beforeFirstPaint(storageKey: string) {
  const root = document.documentElement;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") root.dataset.theme = saved;
  } catch {
    // blocked storage, follow the OS
  }

  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("preplay");
}

export const beforeFirstPaintScript = `(${beforeFirstPaint.toString()})(${JSON.stringify(THEME_STORAGE_KEY)})`;
