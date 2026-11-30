import { createContext } from "react";
import type { PomodoroTimer } from "./PomodoroContext";

// Kept in its own module so dev hot reloads of the provider don't create a new context object.
export const PomodoroContext = createContext<PomodoroTimer | null>(null);
