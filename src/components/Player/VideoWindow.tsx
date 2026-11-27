import { WindowFooter } from "../Basic/Window";
import ProgressBar from "./ProgressBar";
import UrlBar from "./UrlBar";
import { useVideo } from "./VideoContext";
import VideoControls from "./VideoControls";
import VideoSurface from "./VideoSurface";

/** video_player.exe: YouTube videos (paste a link or pick a set in Settings > video), independent from the radio. */
export default function VideoWindow() {
  const { wallpaper, title } = useVideo();
  return (
    <div className="flex min-h-0 flex-auto flex-col overflow-hidden [&>*]:shrink-0">
      <UrlBar className="mx-3 mt-3" />
      {wallpaper ? (
        <p className="sunken m-3 border-2 border-dashed border-primary px-3 py-6 text-center text-xs text-ink">
          video is on the wallpaper
        </p>
      ) : (
        // shrinks (letterboxed) instead of scrolling when the window is short
        <VideoSurface
          mode="window"
          className="sunken video-frame relative m-3 aspect-video min-h-16 shrink! overflow-hidden border-2 border-primary bg-black"
        />
      )}
      <p aria-label="Video title" className="truncate px-3 pb-1 text-xs text-ink">
        {title ?? "loading…"}
      </p>
      <ProgressBar className="px-3 pb-2 text-ink" />
      <VideoControls />
      <WindowFooter />
    </div>
  );
}
