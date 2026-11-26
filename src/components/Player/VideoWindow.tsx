import { WindowFooter } from "../Basic/Window";
import { useMusic } from "./MusicContext";
import VideoControls from "./VideoControls";
import VideoSurface from "./VideoSurface";

/** video_player.exe: the picture of the current music, with its own controls. */
export default function VideoWindow() {
  const { wallpaper } = useMusic();
  return (
    <div className="flex min-h-0 flex-auto flex-col overflow-hidden [&>*]:shrink-0">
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
      <VideoControls />
      <WindowFooter />
    </div>
  );
}
