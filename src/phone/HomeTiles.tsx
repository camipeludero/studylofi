import type { ReactNode } from "react";
import type { TileId } from "./homeLayout";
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
type TileDef = { label: string; wide?: boolean; render: (open: Open) => ReactNode };

/** Every home tile: its name (for editing), width, and what it opens. */
export const TILE_DEFS: Record<TileId, TileDef> = {
  weather: { label: "date + weather", render: (open) => <DateWeatherTile onOpen={() => open("weather")} /> },
  quote: { label: "quote", render: (open) => <QuoteTile onOpen={() => open("quotes")} /> },
  clock: { label: "clock", wide: true, render: (open) => <ClockTile onOpen={() => open("clock")} /> },
  radio: { label: "radio", wide: true, render: (open) => <RadioTile onOpen={() => open("music")} /> },
  focus: { label: "focus", render: (open) => <FocusTile onOpen={() => open("pomodoro")} /> },
  habits: { label: "habits", render: (open) => <HabitsTile onOpen={() => open("habits")} /> },
  images: { label: "images", render: (open) => <ImagesTile onOpen={() => open("images")} /> },
  pet: { label: "pet", render: (open) => <PetTile onOpen={() => open("pet")} /> },
  timeLeft: { label: "time left", wide: true, render: () => <TimeLeftTile /> },
};
