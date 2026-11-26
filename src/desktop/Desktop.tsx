import { useMediaQuery } from "@/hooks/useMediaQuery";
import DesktopWindow from "./DesktopWindow";
import Taskbar from "./Taskbar";
import { useWindowManager } from "./WindowManager";
import { WIDGETS } from "./widgets";

export default function Desktop() {
  const { state } = useWindowManager();
  const floating = !useMediaQuery("(max-width: 639px)");

  return (
    <div className="flex h-dvh flex-col">
      <main
        className={`wallpaper relative min-h-0 flex-1 ${floating ? "overflow-hidden" : "flex flex-col gap-3 overflow-y-auto p-3"}`}
      >
        <h1 className="sr-only">studylofi</h1>
        {/* stable registry order keeps widgets mounted when focus changes; z-index handles stacking */}
        {WIDGETS.filter((w) => state.windows[w.id].open).map((w) => (
          <DesktopWindow key={w.id} widget={w} floating={floating} />
        ))}
      </main>
      <Taskbar />
    </div>
  );
}
