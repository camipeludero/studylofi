import { useEffect, useRef, type RefObject } from "react";
import { loadYouTubeApi, type YTPlayer } from "./youtube";
import type { Track } from "./tracks";

export type PlaybackPosition = { videoId: string; time: number };
export type PlaybackStatus = "playing" | "paused" | "stopped";

type Options = {
  track: Track;
  volume: number;
  muted: boolean;
  status: PlaybackStatus;
  /** Shared across mounts so playback continues where it left off when the player moves. */
  resume: RefObject<PlaybackPosition | null>;
};

export const startFor = (track: Track, resume: PlaybackPosition | null) =>
  Math.floor(resume?.videoId === track.videoId ? resume.time : (track.start ?? 0));

/** Mounts a chrome-less, autoplaying, looping YouTube player into `container`. */
export function useYouTubePlayer(container: RefObject<HTMLDivElement | null>, { track, volume, muted, status, resume }: Options) {
  const player = useRef<YTPlayer | null>(null);
  const latest = useRef({ track, volume, muted, status });

  useEffect(() => {
    latest.current = { track, volume, muted, status };
  });

  useEffect(() => {
    let cancelled = false;
    const el = container.current;
    const host = document.createElement("div");
    el?.append(host);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled) return;
        const initial = latest.current;
        new YT.Player(host, {
          videoId: initial.track.videoId,
          playerVars: {
            autoplay: initial.status === "playing" ? 1 : 0,
            mute: 1,
            controls: 0,
            rel: 0,
            fs: 0,
            iv_load_policy: 3,
            playsinline: 1,
            disablekb: 1,
            start: startFor(initial.track, resume.current),
          },
          events: {
            onReady: ({ target }) => {
              if (cancelled) {
                target.destroy();
                return;
              }
              player.current = target;
              const { volume, muted, status } = latest.current;
              target.setVolume(volume);
              if (muted) target.mute();
              else target.unMute();
              if (status === "playing") target.playVideo();
            },
            onStateChange: ({ data, target }) => {
              if (data !== YT.PlayerState.ENDED || latest.current.status !== "playing") return;
              target.seekTo(latest.current.track.start ?? 0, true);
              target.playVideo();
            },
          },
        });
      })
      .catch(console.error);

    return () => {
      cancelled = true;
      if (player.current) {
        resume.current = { videoId: latest.current.track.videoId, time: player.current.getCurrentTime() };
      }
      player.current?.destroy();
      player.current = null;
      el?.replaceChildren();
    };
  }, [container, resume]);

  useEffect(() => {
    player.current?.loadVideoById({ videoId: track.videoId, startSeconds: track.start ?? 0 });
  }, [track]);

  useEffect(() => {
    const p = player.current;
    if (!p) return;
    // YT methods return the player; never return their result from an effect
    if (status === "playing") {
      p.playVideo();
    } else {
      p.pauseVideo();
      if (status === "stopped") p.seekTo(startFor(latest.current.track, null), true);
    }
  }, [status]);

  useEffect(() => {
    const p = player.current;
    if (!p) return;
    p.setVolume(volume);
    if (muted) p.mute();
    else p.unMute();
  }, [volume, muted]);
}
