import { useResetLink } from "@/account/useResetLink";
import StickyNotes from "@/components/Notes/StickyNotes";
import DesktopPet from "@/components/Games/pet/DesktopPet";
import { useVideo } from "@/components/Player/VideoContext";
import VideoSurface from "@/components/Player/VideoSurface";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useAppearance } from "@/settings/AppearanceContext";
import DesktopWindow from "./DesktopWindow";
import SceneBoundary from "./SceneBoundary";
import SceneLayer from "./SceneLayer";
import Taskbar from "./Taskbar";
import { useWindowManager } from "./WindowManager";
import { WIDGETS } from "./widgets";

export default function Desktop() {
  const { state } = useWindowManager();
  const { wallpaper } = useVideo();
  const { background } = useAppearance();
  const floating = !useMediaQuery("(max-width: 639px)");
  useResetLink();

  return (
    <div className="flex h-dvh flex-col">
      <div className="wallpaper relative min-h-0 flex-1">
        {!wallpaper && (
          <SceneBoundary key={background.id}>
            <SceneLayer background={background} />
          </SceneBoundary>
        )}
        {wallpaper && (
          <VideoSurface mode="wallpaper" className="video-wallpaper pointer-events-none absolute inset-0 overflow-hidden" />
        )}
        <main
          className={`absolute inset-0 ${floating ? "overflow-hidden" : "flex flex-col gap-3 overflow-y-auto p-3"}`}
        >
          <h1 className="sr-only">studylofi</h1>
          <StickyNotes floating={floating} />
          {/* stable registry order keeps widgets mounted when focus changes; z-index handles stacking */}
          {WIDGETS.filter((w) => state.windows[w.id].open).map((w) => (
            <DesktopWindow key={w.id} widget={w} floating={floating} />
          ))}
        </main>
        {/* the pet walks on the taskbar; not on phones, where windows stack */}
        {floating && <DesktopPet />}
      </div>
      <Taskbar />
    </div>
  );
}
