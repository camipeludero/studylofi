import { createContext, use, useEffect, type ReactNode } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { DEFAULT_THEME, isThemeId, THEME_KEY, type ThemeId } from "./themes";

type Theme = { theme: ThemeId; setTheme: (theme: ThemeId) => void };

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [stored, setTheme] = useLocalStorage<ThemeId>(THEME_KEY, DEFAULT_THEME);
  const theme = isThemeId(stored) ? stored : DEFAULT_THEME;

  // index.html sets this before first paint too, to avoid a flash of the default theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return <ThemeContext value={{ theme, setTheme }}>{children}</ThemeContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
