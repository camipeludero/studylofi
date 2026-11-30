import type { ReactNode } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { BACKGROUNDS } from "@/settings/backgrounds";
import { WindowFooter } from "../Basic/Window";
import BackgroundPicker from "./BackgroundPicker";
import ClockFormat from "./ClockFormat";
import FontPicker from "./FontPicker";
import GameSettings from "./GameSettings";
import HabitSettings from "./HabitSettings";
import MusicSettings from "./MusicSettings";
import Section from "./Section";
import ThemePicker from "./ThemePicker";
import VideoSettings from "./VideoSettings";
import WeatherSettings from "./WeatherSettings";

export const OPEN_SECTIONS_KEY = "studylofi.settings.open";

const SECTIONS: { id: string; title: string; content: ReactNode; hidden?: boolean }[] = [
  { id: "themes", title: "themes", content: <ThemePicker /> },
  // only worth showing once there are scene images besides the theme pattern
  { id: "scene", title: "scene", content: <BackgroundPicker />, hidden: BACKGROUNDS.length < 2 },
  { id: "music", title: "music", content: <MusicSettings /> },
  { id: "fonts", title: "fonts", content: <FontPicker /> },
  { id: "clock", title: "clock", content: <ClockFormat /> },
  { id: "habits", title: "habits", content: <HabitSettings /> },
  { id: "weather", title: "weather", content: <WeatherSettings /> },
  { id: "games", title: "games", content: <GameSettings /> },
  { id: "video", title: "video", content: <VideoSettings /> },
];

export default function Settings() {
  const [open, setOpen] = useLocalStorage<string[]>(OPEN_SECTIONS_KEY, ["themes"]);
  const toggle = (id: string, isOpen: boolean) =>
    setOpen((list) => (isOpen ? [...new Set([...list, id])] : list.filter((s) => s !== id)));

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col gap-3 overflow-y-auto p-4 text-sm text-ink">
        {SECTIONS.filter((s) => !s.hidden).map((s) => (
          <Section key={s.id} title={s.title} open={open.includes(s.id)} onToggle={(isOpen) => toggle(s.id, isOpen)}>
            {s.content}
          </Section>
        ))}
      </div>
      <WindowFooter />
    </>
  );
}
