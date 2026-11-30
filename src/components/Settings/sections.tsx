import type { ReactNode } from "react";
import type { WidgetId } from "@/desktop/windowsReducer";
import { BACKGROUNDS } from "@/settings/backgrounds";
import BackgroundPicker from "./BackgroundPicker";
import ClockFormat from "./ClockFormat";
import FontPicker from "./FontPicker";
import GameSettings from "./GameSettings";
import HabitSettings from "./HabitSettings";
import MusicSettings from "./MusicSettings";
import ThemePicker from "./ThemePicker";
import VideoSettings from "./VideoSettings";
import WeatherSettings from "./WeatherSettings";

type SettingsSection = { id: string; title: string; content: ReactNode; hidden?: boolean; apps?: WidgetId[] };

/** `apps`: on phones these settings live inside those apps instead (⚙ in the app's title bar). */
export const SECTIONS: SettingsSection[] = [
  { id: "themes", title: "themes", content: <ThemePicker /> },
  // only worth showing once there are scene images besides the theme pattern
  { id: "scene", title: "scene", content: <BackgroundPicker />, hidden: BACKGROUNDS.length < 2 },
  { id: "music", title: "music", content: <MusicSettings />, apps: ["music"] },
  { id: "fonts", title: "fonts", content: <FontPicker /> },
  { id: "clock", title: "clock", content: <ClockFormat />, apps: ["clock"] },
  { id: "habits", title: "habits", content: <HabitSettings />, apps: ["habits"] },
  { id: "weather", title: "weather", content: <WeatherSettings />, apps: ["weather"] },
  { id: "games", title: "games", content: <GameSettings />, apps: ["games", "snake", "blocks", "sudoku"] },
  { id: "video", title: "video", content: <VideoSettings />, apps: ["video"] },
];

/** The settings an app owns on phones, if any. */
export const appSettings = (id: WidgetId) => SECTIONS.find((s) => !s.hidden && s.apps?.includes(id));
