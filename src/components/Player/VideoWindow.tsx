import expandIcon from "@/assets/icons/expand.svg";
import MaskIcon from "../Basic/MaskIcon";
import { WindowFooter } from "../Basic/Window";
import { useMusic } from "./MusicContext";
import VideoSurface from "./VideoSurface";

/** video_player.exe: the picture of the current music, plus the wallpaper toggle. */
export default function VideoWindow() {
  const { wallpaper, toggleWallpaper } = useMusic();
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
      <WindowFooter>
        <span />
        <button
          type="button"
          className="win-btn ml-auto inline-flex size-[22px] items-center justify-center rounded-[3px] border-2 border-border bg-surface p-0.5 text-border"
          aria-pressed={wallpaper}
          aria-label="Video as wallpaper"
          title={wallpaper ? "Back to window" : "Video as wallpaper"}
          onClick={toggleWallpaper}
        >
          <MaskIcon src={expandIcon} className="size-4" />
        </button>
      </WindowFooter>
    </div>
  );
}
