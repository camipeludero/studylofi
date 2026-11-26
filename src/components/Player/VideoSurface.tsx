import { useRef } from "react";
import { useMusic } from "./MusicContext";
import { thumbnail } from "./scenes";
import { useYouTubePlayer } from "./useYouTubePlayer";

/**
 * Hosts the YouTube iframe (music window or wallpaper). YouTube's own UI is hidden by:
 * controls=0, a cover that blocks hover/clicks, the thumbnail shown until YouTube reports
 * real playback (hides spinner, big play button, start/end screens), and cropping the
 * iframe's top/bottom edges (title bar, logo) in CSS.
 */
export default function VideoSurface({ mode, className }: { mode: "window" | "wallpaper" | "hidden"; className: string }) {
  const { track, volume, muted, status, ytPlaying, resume, attachPlayer, detachPlayer, onPlayerState } = useMusic();
  const container = useRef<HTMLDivElement>(null);
  useYouTubePlayer(container, {
    track,
    volume,
    muted,
    status,
    resume,
    onReady: attachPlayer,
    onDestroy: detachPlayer,
    onStateChange: onPlayerState,
  });
  const covered = status !== "playing" || !ytPlaying;

  // className must set positioning (relative/absolute): the iframe and cover are absolutely placed inside
  return (
    <div data-video-surface={mode} aria-hidden="true" className={className}>
      <div ref={container} className="yt-crop absolute inset-0" />
      <div
        data-testid="video-cover"
        data-covered={covered}
        className="absolute inset-0 bg-cover bg-center"
        style={covered ? { backgroundImage: `url(${thumbnail(track.videoId)})` } : undefined}
      />
    </div>
  );
}
