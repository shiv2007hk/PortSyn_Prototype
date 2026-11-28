import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

export type Theme = "dark" | "light";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

// Only an explicit toggle is persisted. Until then each area uses its route
// default: dark for the public landing/login, light for the internal workspace.
const CHOICE_KEY = "portsync_theme_choice";

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function defaultThemeForPath(pathname: string): Theme {
  return pathname.startsWith("/app") ? "light" : "dark";
}

function readChoice(): Theme | null {
  try {
    const saved = localStorage.getItem(CHOICE_KEY);
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    return null;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [choice, setChoice] = useState<Theme | null>(readChoice);
  const theme = choice ?? defaultThemeForPath(pathname);

  useEffect(() => {
    try {
      if (choice) {
        localStorage.setItem(CHOICE_KEY, choice);
      } else {
        localStorage.removeItem(CHOICE_KEY);
      }
    } catch {
      // ignore
    }
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    root.classList.toggle("theme-dark", theme === "dark");
    root.classList.toggle("theme-light", theme === "light");
  }, [theme, choice]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      toggleTheme: () => setChoice(theme === "dark" ? "light" : "dark"),
      setTheme: (newTheme) => setChoice(newTheme),
    }),
    [theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

// Backward compatibility alias for landing page imports
export const useLandingTheme = useTheme;