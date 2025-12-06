import { createContext, useState, useEffect, useCallback } from "react";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeMode] = useState(
    () => localStorage.getItem("themeMode") || "scheduled"
  );
  const [effectiveTheme, setEffectiveTheme] = useState("light");

  const applyTheme = useCallback((theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    setEffectiveTheme(theme);
  }, []);

  useEffect(() => {
    let intervalId;
    let mediaQuery;

    const handleSystemThemeChange = (e) => {
      applyTheme(e.matches ? "dark" : "light");
    };

    const applyScheduledTheme = () => {
      const currentHour = new Date().getHours();
      const isDayTime = currentHour >= 8 && currentHour < 18;
      applyTheme(isDayTime ? "light" : "dark");
    };

    if (themeMode === "light") {
      applyTheme("light");
    } else if (themeMode === "dark") {
      applyTheme("dark");
    } else if (themeMode === "system") {
      mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      handleSystemThemeChange(mediaQuery);
      mediaQuery.addEventListener("change", handleSystemThemeChange);
    } else if (themeMode === "scheduled") {
      applyScheduledTheme();
      intervalId = setInterval(applyScheduledTheme, 60000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (mediaQuery)
        mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, [themeMode, applyTheme]);

  useEffect(() => {
    localStorage.setItem("themeMode", themeMode);
  }, [themeMode]);

  const value = {
    themeMode,
    setThemeMode,
    effectiveTheme,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};
