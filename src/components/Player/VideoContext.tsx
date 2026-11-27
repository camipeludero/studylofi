import { use, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { VideoContext } from "./video.context";
import { useWindowManager } from "@/desktop/WindowManager";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { DEFAULT_SCENE, isSceneId, nextIndex, prevIndex, SCENES, thumbnail, type SceneId, type Track } from "./scenes";
import type { PlaybackPosition, PlaybackStatus } from "./useYouTubePlayer";
import { YT_STATE, type YTPlayer } from "./youtube";
import { parseYouTubeUrl } from "./youtubeUrl";

export const WALLPAPER_KEY = "studylofi.videoWallpaper";
export const SCENE_KEY = "studylofi.scene";
const DEFAULT_VOLUME = 50;
const PROGRESS_MS = 500;

export type Progress = { time: number; duration: number; live: boolean };

export type Video = {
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
  toggleWallpaper: () => void;
  /** wiring for VideoSurface's player */
  attachPlayer: (player: YTPlayer) => void;
  detachPlayer: () => void;
  onPlayerState: (state: number, player: YTPlayer) => void;
};

const NO_PROGRESS: Progress = { time: 0, duration: 0, live: false };

export function VideoProvider({ children }: { children: ReactNode }) {
  const { dispatch } = useWindowManager();
  const [storedScene, setStoredScene] = useLocalStorage<SceneId>(SCENE_KEY, DEFAULT_SCENE);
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

  const sceneId: SceneId = isSceneId(storedScene) ? storedScene : DEFAULT_SCENE;
  const tracks: readonly Track[] = (SCENES.find((s) => s.id === sceneId) ?? SCENES[0]).tracks;
  const track = custom ?? tracks[index % tracks.length] ?? SCENES[0].tracks[0];

  const resetNowPlaying = () => {
    setTitle(null);
    setYtPlaying(false);
    setProgress(NO_PROGRESS);
    setStatus("playing"); // changing track autoplays
  };

  const next = () => {
    setCustom(null);
    setIndex((i) => nextIndex(i % tracks.length, tracks.length));
    resetNowPlaying();
  };

  const video: Video = {
    track,
    title,
    sceneId,
    volume,
    muted,
    status,
    ytPlaying,
    progress,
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
  const handlers = useRef(video);
  useEffect(() => {
    handlers.current = video;
  });
  useEffect(() => {
    if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
    const label = SCENES.find((s) => s.id === sceneId)?.label;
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

  return <VideoContext value={video}>{children}</VideoContext>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useVideo() {
  const ctx = use(VideoContext);
  if (!ctx) throw new Error("useVideo must be used inside VideoProvider");
  return ctx;
}
