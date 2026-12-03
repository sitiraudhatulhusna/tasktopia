import { createContext, useContext, useEffect, useState } from "react";

const KEY = "tasktopia-theme"; // "light" | "dark" | "system"
const ThemeContext = createContext(null);

const systemPrefersDark = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;

/** Light / dark / follow-the-device theme, remembered in this browser. */
export function ThemeProvider({ children }) {
  const [pref, setPref] = useState(() => {
    try {
      return localStorage.getItem(KEY) || "system";
    } catch {
      return "system";
    }
  });
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  // Follow the device setting live when "system" is chosen
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return undefined;
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const theme = pref === "system" ? (systemDark ? "dark" : "light") : pref;

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme === "dark" ? "tasktopia-dark" : "tasktopia");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#16141f" : "#6c5ce7");
    try {
      localStorage.setItem(KEY, pref);
    } catch {
      /* storage unavailable */
    }
  }, [theme, pref]);

  const toggle = () => setPref(theme === "dark" ? "light" : "dark");

  return <ThemeContext.Provider value={{ pref, setPref, theme, toggle }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
