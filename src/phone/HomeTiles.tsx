import type { ReactNode } from "react";
import type { TileId, TileSize } from "./homeLayout";
import CalendarTile from "./tiles/CalendarTile";
import ClockTile from "./tiles/ClockTile";
import DateWeatherTile from "./tiles/DateWeatherTile";
import FocusTile from "./tiles/FocusTile";
import HabitsTile from "./tiles/HabitsTile";
import ImagesTile from "./tiles/ImagesTile";
import PetTile from "./tiles/PetTile";
import QuoteTile from "./tiles/QuoteTile";
import RadioTile from "./tiles/RadioTile";
import TimeLeftTile from "./tiles/TimeLeftTile";
import type { Route } from "./usePhoneRoute";

type Open = (route: Exclude<Route, null>) => void;
type TileDef = { label: string; render: (open: Open, size: TileSize) => ReactNode };

/** Every home tile: its name (for editing) and what it shows at each size. */
export const TILE_DEFS: Record<TileId, TileDef> = {
  weather: { label: "date + weather", render: (open) => <DateWeatherTile onOpen={() => open("weather")} /> },
  quote: { label: "quote", render: (open, size) => <QuoteTile size={size} onOpen={() => open("quotes")} /> },
  clock: { label: "clock", render: (open, size) => <ClockTile size={size} onOpen={() => open("clock")} /> },
  radio: { label: "radio", render: (open, size) => <RadioTile size={size} onOpen={() => open("music")} /> },
  focus: { label: "focus", render: (open) => <FocusTile onOpen={() => open("pomodoro")} /> },
  habits: { label: "habits", render: (open, size) => <HabitsTile size={size} onOpen={() => open("habits")} /> },
  calendar: { label: "calendar", render: (open, size) => <CalendarTile size={size} onOpen={() => open("calendar")} /> },
  images: { label: "images", render: (open, size) => <ImagesTile size={size} onOpen={() => open("images")} /> },
  pet: { label: "pet", render: (open) => <PetTile onOpen={() => open("pet")} /> },
  timeLeft: { label: "time left", render: () => <TimeLeftTile /> },
};
