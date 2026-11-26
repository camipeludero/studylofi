import { WindowFooter } from "../Basic/Window";
import { useMusic } from "./MusicContext";
import PlayerControl from "./PlayerControl";
import ProgressBar from "./ProgressBar";
import UrlBar from "./UrlBar";
import VideoSurface from "./VideoSurface";

export default function VideoPlayer() {
  const { wallpaper, title } = useMusic();

  return (
    <div className="flex min-h-0 flex-auto flex-col gap-2 overflow-y-auto">
      <UrlBar />
      {wallpaper ? (
        <p className="sunken mx-3 border-2 border-dashed border-primary px-3 py-6 text-center text-xs">
          video is on the wallpaper
        </p>
      ) : (
        <VideoSurface
          mode="window"
          className="sunken video-frame relative mx-3 aspect-video max-h-[calc(100dvh-18rem)] shrink-0 overflow-hidden border-2 border-primary bg-black"
        />
      )}
      <p className="truncate px-4 text-xs text-ink" aria-label="Now playing">
        {title ?? "loading…"}
      </p>
      <ProgressBar />
      <PlayerControl />
      <WindowFooter />
    </div>
  );
}
