const THEME_KEY = "kit_theme";
const ZOOM_KEY = "kit_app_zoom";

export type ThemeMode = "light" | "dark";

export function getStoredTheme(): ThemeMode {
  try {
    const val = localStorage.getItem(THEME_KEY);
    if (val === "dark" || val === "light") return val;
    if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) return "dark";
  } catch {
    // ignore
  }
  return "light";
}

export function setStoredTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
  if (theme === "dark") {
    document.documentElement.classList.add("dark");
  } else {
    document.documentElement.classList.remove("dark");
  }
}

export function getStoredZoom(): number {
  try {
    const raw = localStorage.getItem(ZOOM_KEY);
    const num = raw ? Number(raw) : 1;
    if (Number.isFinite(num) && num >= 0.7 && num <= 1.8) return num;
  } catch {
    // ignore
  }
  return 1;
}

export function setStoredZoom(zoom: number): void {
  const clamped = Math.min(1.8, Math.max(0.7, Number(zoom.toFixed(2))));
  try {
    localStorage.setItem(ZOOM_KEY, String(clamped));
  } catch {
    // ignore
  }
}
