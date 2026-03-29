import { useState, useEffect, useCallback } from "react";
import { getSettings, setTheme, type Settings } from "../api/settings";

type Theme = Settings["theme"];

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.removeAttribute("data-theme");

  if (theme === "light" || theme === "dark") {
    root.setAttribute("data-theme", theme);
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("system");

  useEffect(() => {
    getSettings().then((s) => {
      setThemeState(s.theme);
      applyTheme(s.theme);
    });
  }, []);

  const updateTheme = useCallback(async (newTheme: Theme) => {
    setThemeState(newTheme);
    applyTheme(newTheme);
    await setTheme(newTheme);
  }, []);

  return { theme, setTheme: updateTheme };
}
