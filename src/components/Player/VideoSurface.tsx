import { useRef } from "react";
import { useMusic } from "./MusicContext";
import { useYouTubePlayer } from "./useYouTubePlayer";

const thumbnail = (videoId: string) => `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

/** Hosts the YouTube iframe (in the music window or on the wallpaper) under a cover that hides YouTube's own UI. */
export default function VideoSurface({ mode, className }: { mode: "window" | "wallpaper"; className: string }) {
  const { track, volume, muted, status, resume } = useMusic();
  const container = useRef<HTMLDivElement>(null);
  useYouTubePlayer(container, { track, volume, muted, status, resume });
  const covered = status !== "playing";

  return (
    // className must set positioning (relative/absolute): the iframe and cover are absolutely placed inside
    <div data-video-surface={mode} aria-hidden="true" className={className}>
      <div ref={container} className="absolute inset-0" />
      {/* blocks clicks/hover on the iframe; shows the thumbnail instead of YouTube's paused screen */}
      <div
        data-testid="video-cover"
        data-covered={covered}
        className={`absolute inset-0 bg-cover bg-center ${covered ? "" : "bg-transparent"}`}
        style={covered ? { backgroundImage: `url(${thumbnail(track.videoId)})` } : undefined}
      />
    </div>
  );
}
