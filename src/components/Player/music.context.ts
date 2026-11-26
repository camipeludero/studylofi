import { createContext } from "react";
import type { Music } from "./MusicContext";

// Kept in its own module so dev hot reloads of the provider (or anything it imports)
// don't create a new context object while the page still holds the old one.
export const MusicContext = createContext<Music | null>(null);
