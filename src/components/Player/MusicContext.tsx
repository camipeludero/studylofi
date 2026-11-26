import { createContext, use, useRef, useState, type ReactNode, type RefObject } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { nextIndex, prevIndex, TRACKS, type Track } from "./tracks";
import type { PlaybackPosition } from "./useYouTubePlayer";

export const WALLPAPER_KEY = "studylofi.videoWallpaper";
const DEFAULT_VOLUME = 50;

type Music = {
  track: Track;
  volume: number;
  muted: boolean;
  /** Video fills the desktop background instead of the music window. */
  wallpaper: boolean;
  resume: RefObject<PlaybackPosition | null>;
  next: () => void;
  prev: () => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleWallpaper: () => void;
};

const MusicContext = createContext<Music | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  const [wallpaper, setWallpaper] = useLocalStorage(WALLPAPER_KEY, false);
  const resume = useRef<PlaybackPosition | null>(null);

  const music: Music = {
    track: TRACKS[index] ?? TRACKS[0]!,
    volume,
    muted,
    wallpaper,
    resume,
    next: () => setIndex((i) => nextIndex(i, TRACKS.length)),
    prev: () => setIndex((i) => prevIndex(i, TRACKS.length)),
    setVolume: (value) => {
      setVolumeState(value);
      setMuted(value === 0);
    },
    toggleMute: () => {
      // unmuting at 0 would stay silent
      if (muted && volume === 0) setVolumeState(DEFAULT_VOLUME);
      setMuted((m) => !m);
    },
    toggleWallpaper: () => setWallpaper((w) => !w),
  };

  return <MusicContext value={music}>{children}</MusicContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMusic() {
  const ctx = use(MusicContext);
  if (!ctx) throw new Error("useMusic must be used inside MusicProvider");
  return ctx;
}
