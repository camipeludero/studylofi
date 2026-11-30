import { useEffect, useState } from "react";
import { WIDGET_IDS, type WidgetId } from "@/desktop/windowsReducer";

/** What the phone shows: home, an app, or the games folder. */
export type Route = WidgetId | "games-folder" | null;

const isRoute = (v: unknown): v is Exclude<Route, null> =>
  v === "games-folder" || (WIDGET_IDS as readonly unknown[]).includes(v);
const fromHistory = (state: unknown): Route => {
  const app = (state as { app?: unknown } | null)?.app;
  return isRoute(app) ? app : null;
};

/** The open app lives in browser history, so the browser / Android back button goes home. */
export function usePhoneRoute() {
  const [route, setRoute] = useState<Route>(() => fromHistory(history.state));

  useEffect(() => {
    const onPop = (e: PopStateEvent) => setRoute(fromHistory(e.state));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const open = (app: Exclude<Route, null>) => {
    if (app === route) return;
    history.pushState({ app }, "");
    setRoute(app);
  };
  const back = () => {
    if (route === null) return;
    if (fromHistory(history.state) !== null) history.back();
    else setRoute(null);
  };
  return { route, open, back };
}
