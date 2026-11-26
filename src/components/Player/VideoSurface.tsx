import { useRef } from "react";
import { useMusic } from "./MusicContext";
import { useYouTubePlayer } from "./useYouTubePlayer";

/** The element the YouTube iframe is mounted into, either in the music window or on the wallpaper. */
export default function VideoSurface({ mode, className }: { mode: "window" | "wallpaper"; className: string }) {
  const { track, volume, muted, resume } = useMusic();
  const container = useRef<HTMLDivElement>(null);
  useYouTubePlayer(container, { track, volume, muted, resume });
  return <div ref={container} data-video-surface={mode} aria-hidden={mode === "wallpaper"} className={className} />;
}
