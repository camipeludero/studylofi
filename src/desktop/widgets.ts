import type { ComponentType } from "react";
import About from "@/components/About/About";
import VideoPlayer from "@/components/Player/VideoPlayer";
import Pomodoro from "@/components/Pomodoro/Pomodoro";
import Settings from "@/components/Settings/Settings";
import Todo from "@/components/TodoList/Todo";
import type { Point, WidgetId } from "./windowsReducer";

type Area = { width: number; height: number };

export type Widget = {
  id: WidgetId;
  /** Window + taskbar title */
  title: string;
  /** Start menu label */
  label: string;
  /** Listed under Start > Widgets (otherwise a top-level Start entry) */
  isTool: boolean;
  /** Default width; height fits content until resized */
  width: number;
  minSize: { width: number; height: number };
  defaultPosition: (area: Area) => Point;
  Component: ComponentType;
};

export const WIDGETS: Widget[] = [
  {
    id: "music",
    title: "lofi_hiphop_radio.mp4",
    label: "Music",
    isTool: true,
    width: 380,
    minSize: { width: 300, height: 260 },
    defaultPosition: () => ({ x: 48, y: 48 }),
    Component: VideoPlayer,
  },
  {
    id: "todo",
    title: "todo_list.exe",
    label: "Todo List",
    isTool: true,
    width: 300,
    minSize: { width: 240, height: 200 },
    defaultPosition: (a) => ({ x: a.width * 0.5, y: a.height * 0.35 }),
    Component: Todo,
  },
  {
    id: "pomodoro",
    title: "pomodoro.exe",
    label: "Pomodoro",
    isTool: true,
    width: 240,
    minSize: { width: 220, height: 220 },
    defaultPosition: (a) => ({ x: a.width - 288, y: 48 }),
    Component: Pomodoro,
  },
  {
    id: "settings",
    title: "settings.exe",
    label: "Settings",
    isTool: false,
    width: 320,
    minSize: { width: 260, height: 240 },
    defaultPosition: (a) => ({ x: a.width / 2 - 160, y: 64 }),
    Component: Settings,
  },
  {
    id: "about",
    title: "about.txt",
    label: "About",
    isTool: false,
    width: 300,
    minSize: { width: 240, height: 160 },
    defaultPosition: (a) => ({ x: a.width / 2 - 150, y: 96 }),
    Component: About,
  },
];
