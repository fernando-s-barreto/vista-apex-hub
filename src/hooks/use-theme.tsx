import { useEffect, useState } from "react";

export type Theme = "light" | "dark";

const KEY = "itu_theme";

function apply(t: Theme) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", t === "dark");
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    try {
      const saved = (localStorage.getItem(KEY) as Theme | null) ?? "light";
      setThemeState(saved);
      apply(saved);
    } catch {
      apply("light");
    }
  }, []);

  function setTheme(t: Theme) {
    setThemeState(t);
    apply(t);
    try { localStorage.setItem(KEY, t); } catch {}
  }

  function toggle() {
    setTheme(theme === "dark" ? "light" : "dark");
  }

  return { theme, setTheme, toggle };
}