import type { ReactNode } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { BACKGROUNDS } from "@/settings/backgrounds";
import Checkbox from "../Basic/Checkbox";
import { WindowFooter } from "../Basic/Window";
import { useMusic } from "../Player/MusicContext";
import BackgroundPicker from "./BackgroundPicker";
import ClockFormat from "./ClockFormat";
import FontPicker from "./FontPicker";
import ScenePicker from "./ScenePicker";
import Section from "./Section";
import ThemePicker from "./ThemePicker";
import WeatherSettings from "./WeatherSettings";

export const OPEN_SECTIONS_KEY = "studylofi.settings.open";

function VideoSetting() {
  const { wallpaper, toggleWallpaper } = useMusic();
  return (
    <Checkbox checked={wallpaper} onChange={toggleWallpaper}>
      play video as wallpaper
    </Checkbox>
  );
}

const SECTIONS: { id: string; title: string; content: ReactNode; hidden?: boolean }[] = [
  { id: "themes", title: "themes", content: <ThemePicker /> },
  // only worth showing once there are scene images besides the theme pattern
  { id: "scene", title: "scene", content: <BackgroundPicker />, hidden: BACKGROUNDS.length < 2 },
  { id: "music", title: "music", content: <ScenePicker /> },
  { id: "fonts", title: "fonts", content: <FontPicker /> },
  { id: "clock", title: "clock", content: <ClockFormat /> },
  { id: "weather", title: "weather", content: <WeatherSettings /> },
  { id: "video", title: "video", content: <VideoSetting /> },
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
      <WindowFooter>Made with ♥ by Cami</WindowFooter>
    </>
  );
}
