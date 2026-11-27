import { createContext } from "react";
import type { Radio } from "./RadioContext";

// Kept in its own module so dev hot reloads of the provider don't create a new context object.
export const RadioContext = createContext<Radio | null>(null);
