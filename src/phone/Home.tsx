import gamepadIcon from "@/assets/icons/game/gamepad.svg";
import { WIDGETS } from "@/desktop/widgets";
import type { WidgetId } from "@/desktop/windowsReducer";
import AppIcon from "./AppIcon";
import ClockTile from "./tiles/ClockTile";
import DateWeatherTile from "./tiles/DateWeatherTile";
import FocusTile from "./tiles/FocusTile";
import HabitsTile from "./tiles/HabitsTile";
import PetTile from "./tiles/PetTile";
import QuoteTile from "./tiles/QuoteTile";
import RadioTile from "./tiles/RadioTile";
import TimeLeftTile from "./tiles/TimeLeftTile";
import type { Route } from "./usePhoneRoute";

/** Apps with an icon on home (the rest open from their tile, or from the games folder). */
const ICON_APPS: WidgetId[] = ["todo", "sketch", "images", "video", "pet", "settings", "account", "about"];

/** Phone home: live widget tiles, then app icons. */
export default function Home({ onOpen }: { onOpen: (route: Exclude<Route, null>) => void }) {
  const icons = WIDGETS.filter((w) => ICON_APPS.includes(w.id));
  return (
    <main className="flex min-h-full flex-col gap-2.5 px-3.5 pt-4 pb-6">
      <h1 className="sr-only">studylofi</h1>
      <div className="grid grid-cols-2 gap-2.5">
        <DateWeatherTile onOpen={() => onOpen("weather")} />
        <QuoteTile onOpen={() => onOpen("quotes")} />
      </div>
      <div className="flex gap-2.5">
        <ClockTile onOpen={() => onOpen("clock")} />
        <RadioTile onOpen={() => onOpen("music")} />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <FocusTile onOpen={() => onOpen("pomodoro")} />
        <HabitsTile onOpen={() => onOpen("habits")} />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <TimeLeftTile />
        <PetTile onOpen={() => onOpen("pet")} />
      </div>
      <nav aria-label="Apps" className="mt-3 grid grid-cols-4 gap-x-2 gap-y-3">
        {icons.map((w) => (
          <AppIcon key={w.id} label={w.label} icon={w.icon} onOpen={() => onOpen(w.id)} />
        ))}
        <AppIcon label="Games" icon={gamepadIcon} onOpen={() => onOpen("games-folder")} />
      </nav>
    </main>
  );
}
