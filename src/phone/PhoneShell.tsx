import { WindowManagerContext } from "@/desktop/windowManager.context";
import { useWindowManager } from "@/desktop/WindowManager";
import type { WindowsAction } from "@/desktop/windowsReducer";
import { WIDGETS } from "@/desktop/widgets";
import { APP_SETTINGS } from "@/components/Settings/sections";
import AppScreen from "./AppScreen";
import GamesFolder from "./GamesFolder";
import Home from "./Home";
import { usePhoneRoute } from "./usePhoneRoute";

/**
 * Phones: a home screen of widget tiles + app icons; apps open full screen.
 * Widgets that open other windows (e.g. habits → settings) navigate instead.
 */
export default function PhoneShell() {
  const wm = useWindowManager();
  const { route, open, back } = usePhoneRoute();
  const dispatch = (action: WindowsAction) => {
    if (action.type === "open") open(action.id);
    else if (action.type === "close") back();
    else wm.dispatch(action);
  };
  const widget = WIDGETS.find((w) => w.id === route);

  return (
    <WindowManagerContext value={{ ...wm, dispatch }}>
      <div className="wallpaper phone h-dvh overflow-x-hidden overflow-y-auto pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
        {route === "games-folder" ? (
          <AppScreen title="games" onBack={back}>
            <GamesFolder onOpen={open} />
          </AppScreen>
        ) : widget ? (
          <AppScreen key={widget.id} title={widget.title} onBack={back} settings={APP_SETTINGS[widget.id]}>
            <widget.Component />
          </AppScreen>
        ) : (
          <Home onOpen={open} />
        )}
      </div>
    </WindowManagerContext>
  );
}
