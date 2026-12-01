import type { ReactNode } from "react";
import type { WidgetId } from "@/desktop/windowsReducer";
import { BACKGROUNDS } from "@/settings/backgrounds";
import BackgroundPicker from "./BackgroundPicker";
import CalendarSettings from "./CalendarSettings";
import ClockFormat from "./ClockFormat";
import FontPicker from "./FontPicker";
import { BlocksSettings, SnakeSettings, SudokuSettings, SweeperSettings } from "./GameSettings";
import HabitSettings from "./HabitSettings";
import MusicSettings from "./MusicSettings";
import ThemePicker from "./ThemePicker";
import VideoSettings from "./VideoSettings";
import WeatherSettings from "./WeatherSettings";

type SettingsSection = { id: string; title: string; content: ReactNode; hidden?: boolean };

/** settings.exe: the global settings. */
export const SECTIONS: SettingsSection[] = [
  { id: "themes", title: "themes", content: <ThemePicker /> },
  // only worth showing once there are scene images besides the theme pattern
  { id: "scene", title: "scene", content: <BackgroundPicker />, hidden: BACKGROUNDS.length < 2 },
  { id: "fonts", title: "fonts", content: <FontPicker /> },
];

/** A widget's own settings, behind ⚙ in its title bar (desktop window or phone app). */
export const APP_SETTINGS: Partial<Record<WidgetId, ReactNode>> = {
  music: <MusicSettings />,
  video: <VideoSettings />,
  clock: <ClockFormat />,
  calendar: <CalendarSettings />,
  habits: <HabitSettings />,
  weather: <WeatherSettings />,
  games: <SweeperSettings />,
  snake: <SnakeSettings />,
  blocks: <BlocksSettings />,
  sudoku: <SudokuSettings />,
};
