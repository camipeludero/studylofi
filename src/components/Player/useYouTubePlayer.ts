import { useEffect, useRef, type RefObject } from "react";
import { loadYouTubeApi, type YTPlayer } from "./youtube";
import type { Track } from "./tracks";

type Options = { track: Track; volume: number; muted: boolean };

/** Mounts a chrome-less, autoplaying, looping YouTube player into `container`. */
export function useYouTubePlayer(container: RefObject<HTMLDivElement | null>, { track, volume, muted }: Options) {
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
            start: initial.track.start ?? 0,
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
      player.current?.destroy();
      player.current = null;
      el?.replaceChildren();
    };
  }, [container]);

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
