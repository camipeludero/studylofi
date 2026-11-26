import { createContext, use, useEffect, type ReactNode } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { DEFAULT_FONT, FONT_KEY, isFontId, type FontId } from "./fonts";
import { DEFAULT_THEME, isThemeId, THEME_KEY, type ThemeId } from "./themes";

type Appearance = {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  font: FontId;
  setFont: (font: FontId) => void;
};

const AppearanceContext = createContext<Appearance | null>(null);

/** Theme + font, persisted and applied as data-theme / data-font on <html>. */
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [storedTheme, setTheme] = useLocalStorage<ThemeId>(THEME_KEY, DEFAULT_THEME);
  const [storedFont, setFont] = useLocalStorage<FontId>(FONT_KEY, DEFAULT_FONT);
  const theme = isThemeId(storedTheme) ? storedTheme : DEFAULT_THEME;
  const font = isFontId(storedFont) ? storedFont : DEFAULT_FONT;

  // index.html also sets these before first paint, to avoid a flash of the defaults
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    document.documentElement.dataset.font = font;
  }, [font]);

  return <AppearanceContext value={{ theme, setTheme, font, setFont }}>{children}</AppearanceContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppearance() {
  const ctx = use(AppearanceContext);
  if (!ctx) throw new Error("useAppearance must be used inside AppearanceProvider");
  return ctx;
}
