import { createContext } from "react";

/** True on the phone layout; lets shared widgets (e.g. Settings) adapt. */
export const PhoneContext = createContext(false);

/** Inside a phone app that has its own settings: opens them. */
export const AppSettingsContext = createContext<(() => void) | null>(null);
