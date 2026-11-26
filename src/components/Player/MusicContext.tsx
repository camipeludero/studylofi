import { createContext, use, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useWindowManager } from "@/desktop/WindowManager";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { DEFAULT_SCENE, isSceneId, nextIndex, prevIndex, SCENES, shuffleIndex, thumbnail, type SceneId, type Track } from "./scenes";
import type { PlaybackPosition, PlaybackStatus } from "./useYouTubePlayer";
import { YT_STATE, type YTPlayer } from "./youtube";
import { parseYouTubeUrl } from "./youtubeUrl";

export const WALLPAPER_KEY = "studylofi.videoWallpaper";
export const SCENE_KEY = "studylofi.scene";
export const SHUFFLE_KEY = "studylofi.shuffle";
export const FAVORITES_KEY = "studylofi.favorites";
const DEFAULT_VOLUME = 50;
const PROGRESS_MS = 500;

export type Favorite = { videoId: string; title: string };
export type Progress = { time: number; duration: number; live: boolean };

type Music = {
  track: Track;
  /** Title reported by the player; null until known */
  title: string | null;
  sceneId: SceneId;
  volume: number;
  muted: boolean;
  status: PlaybackStatus;
  /** YouTube reports the video as actually playing (not buffering/unstarted) */
  ytPlaying: boolean;
  progress: Progress;
  shuffle: boolean;
  favorites: Favorite[];
  isFavorite: boolean;
  /** Video fills the desktop background instead of the music window. */
  wallpaper: boolean;
  resume: RefObject<PlaybackPosition | null>;
  next: () => void;
  prev: () => void;
  setScene: (id: SceneId) => void;
  /** Plays a pasted YouTube link; returns an error message or null */
  playUrl: (input: string) => string | null;
  seek: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  togglePlay: () => void;
  stop: () => void;
  toggleShuffle: () => void;
  toggleFavorite: () => void;
  toggleWallpaper: () => void;
  /** wiring for VideoSurface's player */
  attachPlayer: (player: YTPlayer) => void;
  detachPlayer: () => void;
  onPlayerState: (state: number, player: YTPlayer) => void;
};

const MusicContext = createContext<Music | null>(null);
const NO_PROGRESS: Progress = { time: 0, duration: 0, live: false };

export function MusicProvider({ children }: { children: ReactNode }) {
  const { dispatch } = useWindowManager();
  const [storedScene, setStoredScene] = useLocalStorage<SceneId>(SCENE_KEY, DEFAULT_SCENE);
  const [shuffle, setShuffle] = useLocalStorage(SHUFFLE_KEY, false);
  const [favorites, setFavorites] = useLocalStorage<Favorite[]>(FAVORITES_KEY, []);
  const [wallpaper, setWallpaper] = useLocalStorage(WALLPAPER_KEY, false);
  const [index, setIndex] = useState(0);
  const [custom, setCustom] = useState<Track | null>(null);
  const [muted, setMuted] = useState(true);
  const [status, setStatus] = useState<PlaybackStatus>("playing");
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  const [title, setTitle] = useState<string | null>(null);
  const [ytPlaying, setYtPlaying] = useState(false);
  const [progress, setProgress] = useState<Progress>(NO_PROGRESS);
  const [ready, setReady] = useState(false);
  const resume = useRef<PlaybackPosition | null>(null);
  const player = useRef<YTPlayer | null>(null);

  const favoriteTracks = favorites.map((f) => ({ videoId: f.videoId }));
  const wantsFavorites = storedScene === "favorites" && favoriteTracks.length > 0;
  const sceneId: SceneId = isSceneId(storedScene) && (storedScene !== "favorites" || wantsFavorites) ? storedScene : DEFAULT_SCENE;
  const tracks: readonly Track[] =
    sceneId === "favorites" ? favoriteTracks : (SCENES.find((s) => s.id === sceneId) ?? SCENES[0]).tracks;
  const track = custom ?? tracks[index % tracks.length] ?? SCENES[0].tracks[0];
  const isFavorite = favorites.some((f) => f.videoId === track.videoId);

  const resetNowPlaying = () => {
    setTitle(null);
    setYtPlaying(false);
    setProgress(NO_PROGRESS);
    setStatus("playing"); // changing track autoplays
  };

  const next = () => {
    setCustom(null);
    setIndex((i) => (shuffle ? shuffleIndex(i % tracks.length, tracks.length) : nextIndex(i % tracks.length, tracks.length)));
    resetNowPlaying();
  };

  const music: Music = {
    track,
    title,
    sceneId,
    volume,
    muted,
    status,
    ytPlaying,
    progress,
    shuffle,
    favorites,
    isFavorite,
    wallpaper,
    resume,
    next,
    prev: () => {
      setCustom(null);
      setIndex((i) => prevIndex(i % tracks.length, tracks.length));
      resetNowPlaying();
    },
    setScene: (id) => {
      setStoredScene(id);
      setIndex(0);
      setCustom(null);
      resetNowPlaying();
    },
    playUrl: (input) => {
      const parsed = parseYouTubeUrl(input);
      if (!parsed) return "Paste a YouTube link (youtube.com or youtu.be)";
      setCustom(parsed);
      resetNowPlaying();
      return null;
    },
    seek: (seconds) => {
      player.current?.seekTo(seconds, true);
      setProgress((p) => ({ ...p, time: seconds }));
    },
    setVolume: (value) => {
      setVolumeState(value);
      setMuted(value === 0);
    },
    toggleMute: () => {
      // unmuting at 0 would stay silent
      if (muted && volume === 0) setVolumeState(DEFAULT_VOLUME);
      setMuted((m) => !m);
    },
    togglePlay: () => setStatus((s) => (s === "playing" ? "paused" : "playing")),
    stop: () => setStatus("stopped"),
    toggleShuffle: () => setShuffle((s) => !s),
    toggleFavorite: () =>
      setFavorites((list) =>
        list.some((f) => f.videoId === track.videoId)
          ? list.filter((f) => f.videoId !== track.videoId)
          : [...list, { videoId: track.videoId, title: title ?? track.videoId }],
      ),
    // wallpaper on: the video window is redundant, so tuck it away; off: bring the video back into view
    toggleWallpaper: () => {
      setWallpaper(!wallpaper);
      dispatch({ type: wallpaper ? "focus" : "minimize", id: "video" });
    },
    attachPlayer: (p) => {
      player.current = p;
      setReady(true);
    },
    detachPlayer: () => {
      player.current = null;
      setReady(false);
      setYtPlaying(false);
    },
    onPlayerState: (state, p) => {
      setYtPlaying(state === YT_STATE.PLAYING);
      if (state === YT_STATE.PLAYING) setTitle(p.getVideoData()?.title || null);
      if (state !== YT_STATE.ENDED || status !== "playing") return;
      // a pasted video loops; scene videos advance
      if (custom) {
        p.seekTo(custom.start ?? 0, true);
        p.playVideo();
      } else next();
    },
  };

  // elapsed / duration while playing
  useEffect(() => {
    if (!ready || status !== "playing") return;
    const read = () => {
      const p = player.current;
      if (!p) return;
      const duration = p.getDuration() || 0;
      const data = p.getVideoData(); // undefined while a new video loads
      setProgress({ time: p.getCurrentTime() || 0, duration, live: Boolean(data?.isLive) || duration === 0 });
      if (data?.title) setTitle((t) => t ?? data.title ?? null);
    };
    read();
    const id = setInterval(read, PROGRESS_MS);
    return () => clearInterval(id);
  }, [ready, status, track.videoId]);

  // OS media controls. Note: playback happens inside YouTube's iframe, so browsers may still
  // show YouTube's own session; this only helps where the top page owns the session.
  const handlers = useRef(music);
  useEffect(() => {
    handlers.current = music;
  });
  useEffect(() => {
    if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
    const label = sceneId === "favorites" ? "favorites" : SCENES.find((s) => s.id === sceneId)?.label;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: title ?? "studylofi",
      artist: `studylofi · ${label ?? "lofi"}`,
      artwork: [{ src: thumbnail(track.videoId), sizes: "480x360", type: "image/jpeg" }],
    });
    navigator.mediaSession.playbackState = status === "playing" ? "playing" : "paused";
    const actions: [MediaSessionAction, () => void][] = [
      ["play", () => status !== "playing" && handlers.current.togglePlay()],
      ["pause", () => status === "playing" && handlers.current.togglePlay()],
      ["stop", () => handlers.current.stop()],
      ["nexttrack", () => handlers.current.next()],
      ["previoustrack", () => handlers.current.prev()],
    ];
    for (const [action, handler] of actions) {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // unsupported action
      }
    }
  }, [title, sceneId, track.videoId, status]);

  return <MusicContext value={music}>{children}</MusicContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMusic() {
  const ctx = use(MusicContext);
  if (!ctx) throw new Error("useMusic must be used inside MusicProvider");
  return ctx;
}
