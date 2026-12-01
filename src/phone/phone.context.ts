import { createContext } from "react";

/** True on the phone layout; lets shared widgets adapt. */
export const PhoneContext = createContext(false);

/** Inside a widget that has its own settings (desktop window or phone app): opens them. */
export const AppSettingsContext = createContext<(() => void) | null>(null);
