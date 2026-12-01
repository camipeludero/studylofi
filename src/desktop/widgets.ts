import type { ComponentType } from "react";
import aboutIcon from "@/assets/icons/streamline/about.svg";
import accountIcon from "@/assets/icons/streamline/account.svg";
import calendarIcon from "@/assets/icons/streamline/calendar.svg";
import clockIcon from "@/assets/icons/streamline/clock.svg";
import blocksIcon from "@/assets/icons/streamline/blocks.svg";
import bugIcon from "@/assets/icons/streamline/bug.svg";
import doubleIcon from "@/assets/icons/streamline/double.svg";
import brushIcon from "@/assets/icons/streamline/paint.svg";
import pawIcon from "@/assets/icons/streamline/pet.svg";
import snakeIcon from "@/assets/icons/game/snake.svg";
import sudokuIcon from "@/assets/icons/streamline/sudoku.svg";
import imagesIcon from "@/assets/icons/streamline/images.svg";
import musicIcon from "@/assets/icons/streamline/music.svg";
import pomodoroIcon from "@/assets/icons/streamline/pomodoro.svg";
import quotesIcon from "@/assets/icons/streamline/quotes.svg";
import sketchIcon from "@/assets/icons/streamline/sketch.svg";
import settingsIcon from "@/assets/icons/streamline/settings.svg";
import habitsIcon from "@/assets/icons/streamline/habits.svg";
import todoIcon from "@/assets/icons/streamline/todo.svg";
import videoIcon from "@/assets/icons/streamline/video.svg";
import weatherIcon from "@/assets/icons/streamline/weather.svg";
import Calendar from "@/components/Calendar/Calendar";
import ClockWidget from "@/components/Clock/ClockWidget";
import BeeSweeper from "@/components/Games/BeeSweeper";
import BlockDrop from "@/components/Games/blocks/BlockDrop";
import DoubleUp from "@/components/Games/double/DoubleUp";
import PixelPet from "@/components/Games/pet/PixelPet";
import PixelPaint from "@/components/Games/pixelPaint/PixelPaint";
import Snake from "@/components/Games/snake/Snake";
import Sudoku from "@/components/Games/sudoku/Sudoku";
import Habits from "@/components/Habits/Habits";
import Images from "@/components/Images/Images";
import Quotes from "@/components/Quotes/Quotes";
import Sketch from "@/components/Sketch/Sketch";
import Weather from "@/components/Weather/Weather";
import About from "@/components/About/About";
import AccountWindow from "@/account/AccountWindow";
import { neonConfigured } from "@/sync/neon";
import MusicPlayer from "@/components/Player/MusicPlayer";
import VideoWindow from "@/components/Player/VideoWindow";
import Pomodoro from "@/components/Pomodoro/Pomodoro";
import Settings from "@/components/Settings/Settings";
import Todo from "@/components/TodoList/Todo";
import type { Point, WidgetId } from "./windowsReducer";

export type StartMenuGroup = "widgets" | "games" | "top";

type Area = { width: number; height: number };

export type Widget = {
  id: WidgetId;
  /** Window + taskbar title */
  title: string;
  /** Start menu label */
  label: string;
  /** Start menu + phone app icon (Streamline Pixel; snake is drawn on the same grid) */
  icon: string;
  /** Start menu placement: a submenu, or a top-level entry */
  menu: StartMenuGroup;
  /** Default width; height fits content until resized */
  width: number;
  minSize: { width: number; height: number };
  defaultPosition: (area: Area) => Point;
  Component: ComponentType;
};

export const WIDGETS: Widget[] = [
  {
    id: "music",
    title: "music.exe",
    label: "Music",
    icon: musicIcon,
    menu: "widgets",
    width: 340,
    minSize: { width: 260, height: 180 },
    defaultPosition: (a) => ({ x: 48, y: Math.min(330, a.height - 260) }),
    Component: MusicPlayer,
  },
  {
    id: "video",
    title: "video_player.exe",
    label: "Video",
    icon: videoIcon,
    menu: "widgets",
    width: 380,
    minSize: { width: 240, height: 160 },
    defaultPosition: () => ({ x: 48, y: 48 }),
    Component: VideoWindow,
  },

  {
    id: "todo",
    title: "todo_list.exe",
    label: "Todo List",
    icon: todoIcon,
    menu: "widgets",
    width: 300,
    minSize: { width: 240, height: 200 },
    defaultPosition: (a) => ({ x: a.width * 0.5, y: a.height * 0.35 }),
    Component: Todo,
  },
  {
    id: "habits",
    title: "habits.exe",
    label: "Habits",
    icon: habitsIcon,
    menu: "widgets",
    width: 340,
    minSize: { width: 260, height: 180 },
    defaultPosition: (a) => ({ x: a.width * 0.5 - 170, y: a.height * 0.2 }),
    Component: Habits,
  },
  {
    id: "sketch",
    title: "sketch.exe",
    label: "Sketch",
    icon: sketchIcon,
    menu: "widgets",
    width: 460,
    minSize: { width: 320, height: 300 },
    defaultPosition: (a) => ({ x: a.width / 2 - 230, y: 40 }),
    Component: Sketch,
  },
  {
    id: "pomodoro",
    title: "pomodoro.exe",
    label: "Pomodoro",
    icon: pomodoroIcon,
    menu: "widgets",
    width: 240,
    minSize: { width: 220, height: 220 },
    defaultPosition: (a) => ({ x: a.width - 288, y: 48 }),
    Component: Pomodoro,
  },
  {
    id: "clock",
    title: "clock.exe",
    label: "Clock",
    icon: clockIcon,
    menu: "widgets",
    width: 260,
    minSize: { width: 200, height: 160 },
    defaultPosition: (a) => ({ x: a.width - 300, y: a.height - 260 }),
    Component: ClockWidget,
  },
  {
    id: "calendar",
    title: "calendar.exe",
    label: "Calendar",
    icon: calendarIcon,
    menu: "widgets",
    width: 300,
    minSize: { width: 260, height: 300 },
    defaultPosition: (a) => ({ x: a.width * 0.5 - 150, y: 56 }),
    Component: Calendar,
  },
  {
    id: "quotes",
    title: "quotes.txt",
    label: "Quotes",
    icon: quotesIcon,
    menu: "widgets",
    width: 320,
    minSize: { width: 240, height: 160 },
    defaultPosition: (a) => ({ x: 48, y: a.height - 260 }),
    Component: Quotes,
  },
  {
    id: "images",
    title: "image.jpg",
    label: "Images",
    icon: imagesIcon,
    menu: "widgets",
    width: 240,
    minSize: { width: 200, height: 220 },
    defaultPosition: (a) => ({ x: a.width * 0.35, y: a.height * 0.5 }),
    Component: Images,
  },
  {
    id: "weather",
    title: "weather.exe",
    label: "Weather",
    icon: weatherIcon,
    menu: "widgets",
    width: 300,
    minSize: { width: 240, height: 180 },
    defaultPosition: (a) => ({ x: a.width - 340, y: a.height * 0.45 }),
    Component: Weather,
  },
  {
    id: "games",
    title: "bee_sweeper.exe",
    label: "Bee Sweeper",
    icon: bugIcon,
    menu: "games",
    width: 320,
    minSize: { width: 260, height: 320 },
    defaultPosition: (a) => ({ x: a.width / 2 - 160, y: 64 }),
    Component: BeeSweeper,
  },
  {
    id: "paint",
    title: "pixel_paint.exe",
    label: "Pixel Paint",
    icon: brushIcon,
    menu: "games",
    width: 420,
    minSize: { width: 280, height: 360 },
    defaultPosition: (a) => ({ x: a.width / 2 - 180, y: 48 }),
    Component: PixelPaint,
  },
  {
    id: "snake",
    title: "snake.exe",
    label: "Snake",
    icon: snakeIcon,
    menu: "games",
    width: 300,
    minSize: { width: 240, height: 340 },
    defaultPosition: (a) => ({ x: a.width / 2 - 150, y: 48 }),
    Component: Snake,
  },
  {
    id: "blocks",
    title: "block_drop.exe",
    label: "Block Drop",
    icon: blocksIcon,
    menu: "games",
    width: 300,
    minSize: { width: 240, height: 420 },
    defaultPosition: (a) => ({ x: a.width / 2 - 150, y: 32 }),
    Component: BlockDrop,
  },
  {
    id: "sudoku",
    title: "sudoku.exe",
    label: "Sudoku",
    icon: sudokuIcon,
    menu: "games",
    width: 340,
    minSize: { width: 260, height: 420 },
    defaultPosition: (a) => ({ x: a.width / 2 - 170, y: 24 }),
    Component: Sudoku,
  },
  {
    id: "double",
    title: "double_up.exe",
    label: "Double Up",
    icon: doubleIcon,
    menu: "games",
    width: 300,
    minSize: { width: 240, height: 380 },
    defaultPosition: (a) => ({ x: a.width / 2 - 150, y: 40 }),
    Component: DoubleUp,
  },
  {
    id: "pet",
    title: "pixel_pet.exe",
    label: "Pixel Pet",
    icon: pawIcon,
    menu: "games",
    width: 300,
    minSize: { width: 240, height: 300 },
    defaultPosition: (a) => ({ x: a.width - 340, y: 64 }),
    Component: PixelPet,
  },
  // only when accounts are set up (VITE_NEON_* env vars)
  ...(neonConfigured
    ? [
        {
          id: "account",
          title: "account.exe",
          label: "Account",
          icon: accountIcon,
          menu: "top",
          width: 280,
          minSize: { width: 240, height: 220 },
          defaultPosition: (a) => ({ x: a.width / 2 - 140, y: 80 }),
          Component: AccountWindow,
        } satisfies Widget,
      ]
    : []),
  {
    id: "settings",
    title: "settings.exe",
    label: "Settings",
    icon: settingsIcon,
    menu: "top",
    width: 320,
    minSize: { width: 260, height: 240 },
    defaultPosition: (a) => ({ x: a.width / 2 - 160, y: 64 }),
    Component: Settings,
  },
  {
    id: "about",
    title: "about.txt",
    label: "About",
    icon: aboutIcon,
    menu: "top",
    width: 300,
    minSize: { width: 240, height: 160 },
    defaultPosition: (a) => ({ x: a.width / 2 - 150, y: 96 }),
    Component: About,
  },
];
