import { useEffect, useRef, type RefObject } from "react";
import { loadYouTubeApi, type YTPlayer } from "./youtube";
import type { Track } from "./tracks";

export type PlaybackPosition = { videoId: string; time: number };

type Options = {
  track: Track;
  volume: number;
  muted: boolean;
  /** Shared across mounts so playback continues where it left off when the player moves. */
  resume: RefObject<PlaybackPosition | null>;
};

export const startFor = (track: Track, resume: PlaybackPosition | null) =>
  Math.floor(resume?.videoId === track.videoId ? resume.time : (track.start ?? 0));

/** Mounts a chrome-less, autoplaying, looping YouTube player into `container`. */
export function useYouTubePlayer(container: RefObject<HTMLDivElement | null>, { track, volume, muted, resume }: Options) {
  const player = useRef<YTPlayer | null>(null);
  const latest = useRef({ track, volume, muted });

  useEffect(() => {
    latest.current = { track, volume, muted };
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
            autoplay: 1,
            mute: 1,
            controls: 0,
            rel: 0,
            playsinline: 1,
            disablekb: 1,
            start: startFor(initial.track, resume.current),
          },
          events: {
            onReady: ({ target }) => {
              if (cancelled) return target.destroy();
              player.current = target;
              const { volume, muted } = latest.current;
              target.setVolume(volume);
              if (muted) target.mute();
              else target.unMute();
              target.playVideo();
            },
            onStateChange: ({ data, target }) => {
              if (data !== YT.PlayerState.ENDED) return;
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
    p.setVolume(volume);
    if (muted) p.mute();
    else p.unMute();
  }, [volume, muted]);
}
