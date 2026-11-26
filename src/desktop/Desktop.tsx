import { useMusic } from "@/components/Player/MusicContext";
import VideoSurface from "@/components/Player/VideoSurface";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useAppearance } from "@/settings/AppearanceContext";
import DesktopWindow from "./DesktopWindow";
import Taskbar from "./Taskbar";
import { useWindowManager } from "./WindowManager";
import { WIDGETS } from "./widgets";

export default function Desktop() {
  const { state } = useWindowManager();
  // one YouTube player: on the wallpaper, in the video window, or hidden (music keeps playing without the video window)
  const hiddenPlayer = !useMusic().wallpaper && !state.windows.video.open && state.windows.music.open;
  const { wallpaper } = useMusic();
  const { background } = useAppearance();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const floating = !useMediaQuery("(max-width: 639px)");

  return (
    <div className="flex h-dvh flex-col">
      <div className="wallpaper relative min-h-0 flex-1">
        {!wallpaper && background.video && !reduceMotion ? (
          <video
            key={background.id}
            data-scene={background.id}
            aria-hidden="true"
            className="scene-image pointer-events-none absolute inset-0 size-full object-cover"
            src={background.video}
            poster={background.src}
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          !wallpaper &&
          background.src && (
            <div
              data-scene={background.id}
              aria-hidden="true"
              className="scene-image pointer-events-none absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${background.src})` }}
            />
          )
        )}
        {wallpaper && (
          <VideoSurface mode="wallpaper" className="video-wallpaper pointer-events-none absolute inset-0 overflow-hidden" />
        )}
        <main
          className={`absolute inset-0 ${floating ? "overflow-hidden" : "flex flex-col gap-3 overflow-y-auto p-3"}`}
        >
          <h1 className="sr-only">studylofi</h1>
          {/* stable registry order keeps widgets mounted when focus changes; z-index handles stacking */}
          {WIDGETS.filter((w) => state.windows[w.id].open).map((w) => (
            <DesktopWindow key={w.id} widget={w} floating={floating} />
          ))}
        </main>
      </div>
      {hiddenPlayer && (
        <VideoSurface mode="hidden" className="pointer-events-none fixed right-0 bottom-0 size-[200px] opacity-0" />
      )}
      <Taskbar />
    </div>
  );
}
