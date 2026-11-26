import { createContext, use, useEffect, type ReactNode } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { BACKGROUND_KEY, resolveBackground, type Background, type BackgroundChoice } from "./backgrounds";
import { CUSTOM_FONT_KEY, loadCustomFont, parseFontUrl, type CustomFont } from "./customFont";
import { DEFAULT_FONT, FONT_KEY, isFontId, type FontId } from "./fonts";
import { DEFAULT_THEME, isThemeId, THEME_KEY, type ThemeId } from "./themes";

type Appearance = {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  font: FontId;
  setFont: (font: FontId) => void;
  customFont: CustomFont | null;
  /** Validates, loads and selects a font URL. Resolves with an error message, or null on success. */
  addCustomFont: (url: string) => Promise<string | null>;
  /** 12h (AM/PM) vs 24h clocks */
  hour12: boolean;
  setHour12: (hour12: boolean) => void;
  /** "auto" = the theme's scene */
  backgroundChoice: BackgroundChoice;
  setBackgroundChoice: (choice: BackgroundChoice) => void;
  /** the background actually shown */
  background: Background;
};

export const HOUR12_KEY = "studylofi.hour12";

const AppearanceContext = createContext<Appearance | null>(null);

/** Theme + font, persisted and applied as data-theme / data-font on <html>. */
export function AppearanceProvider({ children }: { children: ReactNode }) {
  const [storedTheme, setTheme] = useLocalStorage<ThemeId>(THEME_KEY, DEFAULT_THEME);
  const [storedFont, setFont] = useLocalStorage<FontId>(FONT_KEY, DEFAULT_FONT);
  const [customFont, setCustomFont] = useLocalStorage<CustomFont | null>(CUSTOM_FONT_KEY, null);
  const [hour12, setHour12] = useLocalStorage(HOUR12_KEY, true);
  const [backgroundChoice, setBackgroundChoice] = useLocalStorage<BackgroundChoice>(BACKGROUND_KEY, "auto");
  const theme = isThemeId(storedTheme) ? storedTheme : DEFAULT_THEME;
  const font = isFontId(storedFont) && (storedFont !== "custom" || customFont) ? storedFont : DEFAULT_FONT;

  // index.html also sets these before first paint, to avoid a flash of the defaults
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.font = font;
    if (font === "custom" && customFont) html.style.setProperty("--font-sans", `"${customFont.family}", monospace`);
    else html.style.removeProperty("--font-sans");
  }, [font, customFont]);

  // also loaded when not selected, so the dropdown can preview it
  useEffect(() => {
    if (!customFont) return;
    loadCustomFont(customFont).catch(() => {
      // falls back to the default font; Settings shows errors when adding
    });
  }, [customFont]);

  const addCustomFont = async (url: string) => {
    const parsed = parseFontUrl(url);
    if ("error" in parsed) return parsed.error;
    try {
      await loadCustomFont(parsed);
    } catch (e) {
      return e instanceof Error ? e.message : "Couldn't load that font";
    }
    setCustomFont(parsed);
    setFont("custom");
    return null;
  };

  return (
    <AppearanceContext
      value={{
        theme,
        setTheme,
        font,
        setFont,
        customFont,
        addCustomFont,
        hour12,
        setHour12,
        backgroundChoice,
        setBackgroundChoice,
        background: resolveBackground(backgroundChoice, theme),
      }}
    >
      {children}
    </AppearanceContext>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppearance() {
  const ctx = use(AppearanceContext);
  if (!ctx) throw new Error("useAppearance must be used inside AppearanceProvider");
  return ctx;
}
