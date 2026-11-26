import { createContext, use, useRef, useState, type ReactNode, type RefObject } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { nextIndex, prevIndex, TRACKS, type Track } from "./tracks";
import type { PlaybackPosition, PlaybackStatus } from "./useYouTubePlayer";

export const WALLPAPER_KEY = "studylofi.videoWallpaper";
const DEFAULT_VOLUME = 50;

type Music = {
  track: Track;
  volume: number;
  muted: boolean;
  status: PlaybackStatus;
  /** Video fills the desktop background instead of the music window. */
  wallpaper: boolean;
  resume: RefObject<PlaybackPosition | null>;
  next: () => void;
  prev: () => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  togglePlay: () => void;
  stop: () => void;
  toggleWallpaper: () => void;
};

const MusicContext = createContext<Music | null>(null);

export function MusicProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [status, setStatus] = useState<PlaybackStatus>("playing");
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  const [wallpaper, setWallpaper] = useLocalStorage(WALLPAPER_KEY, false);
  const resume = useRef<PlaybackPosition | null>(null);

  const music: Music = {
    track: TRACKS[index] ?? TRACKS[0]!,
    volume,
    muted,
    status,
    wallpaper,
    resume,
    // changing track autoplays
    next: () => {
      setIndex((i) => nextIndex(i, TRACKS.length));
      setStatus("playing");
    },
    prev: () => {
      setIndex((i) => prevIndex(i, TRACKS.length));
      setStatus("playing");
    },
    togglePlay: () => setStatus((s) => (s === "playing" ? "paused" : "playing")),
    stop: () => setStatus("stopped"),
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
