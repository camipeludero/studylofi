# studylofi roadmap

Source: Figma moodboard `studylofi` (moodboard, icons, themes, widgets, scenes, settings, wireframe pages).

Target experience (wireframe): a retro desktop. Themed grid wallpaper, draggable `.exe` windows, a taskbar with Start menu, open-window tabs and a clock. The lofi video lives in a player window instead of only being the background.

## Feature inventory (from Figma)

| Area | In Figma | Status today |
| --- | --- | --- |
| Desktop shell | Taskbar: Start, window tabs (`pomodoro.exe`, `todo_list.exe`, `lofi_hiphop_radio.mp4`, `image.jpg`), clock | none |
| Start menu | Widgets ▸ (Pomodoro, Todo List, Music, Images, Quotes, Weather), Settings, About, Login | none |
| Window manager | open/close/minimize/maximize, focus, taskbar restore | per-window state only, closed = gone |
| Themes | pink/lilac, classic grey, beige/brown, midnight (stars), moss; 4-5 color palettes + grid wallpaper | pink only |
| Scenes | anime, games, cottage-core, nature, city, minimal | 4 hardcoded videos |
| Settings window | tool toggles (pomodoro, to-do, music, quotes, weather, clock), themes, scenes | none |
| Music player window | YouTube URL bar, video preview, progress + time, like, prev/play-pause/next, shuffle, fullscreen | background video, volume, prev/next |
| Pomodoro | `24:59` pixel clock, play/reset, session/break steppers | done (restyle only) |
| Todo | checklist, add/clear, encouragement footer; ref: progress bar, multiple lists | done (progress bar missing) |
| Images widget | `image.jpg` window (affirmation poster) | none |
| Quotes widget | ref: "Daily Fortune" quote card | none |
| Weather widget | in Start menu + settings | none |
| Clock | taskbar clock + tool toggle | none |
| Soundboard (ref) | ambient mixer: rain, fireplace, ocean, cafe, per-sound volume | none |
| Spotify playlist (ref) | paste playlist URL, track list | none |
| Games | minesweeper-style reference, "games" scene | none |
| Login | Start menu entry | none |
| Pixel icons + mascots | pixel icon set, frog mascots in corner | partial icon set |

## Phase 1: desktop foundation

- [x] Window manager: `windowsReducer` (open, close, minimize, restore, focus/z-order, move) + context; persist open/minimized/positions to localStorage
- [x] Widget registry: `{ id, title ("pomodoro.exe"), icon, component, defaultPosition, defaultSize }`
- [x] `Window` reads state from manager (z-index on focus, taskbar-driven minimize, maximize)
- [x] Taskbar: Start button, one tab per open window (click = focus/minimize toggle), live clock
- [x] Start menu: Widgets submenu opens/focuses windows; About entry (Settings lands in phase 2); close on outside click / Esc
- [x] Grid wallpaper background
- [x] Mobile: windows become full-width stacked sheets, taskbar stays
- [x] Tests: reducer (focus order, reopen after close, persistence round-trip), taskbar + start menu interactions

## Phase 2: themes, settings, about

- [ ] Theme tokens as CSS variables switched by `data-theme` on `<html>`; Tailwind `@theme` reads the vars
- [ ] Themes: pink, classic, beige, midnight (star wallpaper), moss (palettes from Figma)
- [ ] Pixel display font for titles/clock (match Figma typography)
- [ ] Settings window: tool toggles (show/hide widgets), theme swatches, scene picker
- [x] About window ("Made with ❤ by Cami", links) (done in phase 1)
- [ ] Respect `prefers-reduced-motion` and `prefers-color-scheme` for the default theme
- [ ] Tests: theme persistence, toggles hide/show widgets

## Phase 3: music player window

- [x] Move the video into a `lofi_hiphop_radio.mp4` window (done in phase 1)
- [ ] Fullscreen button promotes the video to wallpaper
- [ ] URL bar: paste any YouTube link (parse watch/embed/youtu.be/live/shorts)
- [ ] Controls: play/pause, prev/next, shuffle, progress bar with elapsed time, volume, like (favorites list)
- [ ] Scenes = curated track sets (anime, games, cottage-core, nature, city, minimal) chosen in Settings
- [ ] Media Session API (OS media keys, lock-screen controls)
- [ ] Tests: URL parser, shuffle/next logic, favorites persistence

## Phase 4: new widgets

- [ ] Clock widget (big pixel clock; 12/24h setting)
- [ ] Quotes widget: curated local list, deterministic daily pick, "next" button
- [ ] Images widget: default affirmation poster, upload your own (IndexedDB), cycle images
- [ ] Weather widget: Open-Meteo (no API key) + geolocation with city fallback, °C/°F, pixel weather icons
- [ ] Tests: daily quote picker, weather code → icon mapping, image store

## Phase 5: upgrades to existing tools

- [ ] Pomodoro: notifications on phase end, remaining time in tab title, Space to start/stop, persist lengths
- [ ] Todo: progress bar (n / total), hide progress, delete all; multiple lists (optional)
- [ ] Soundboard window: ambient mixer (rain, fireplace, ocean, cafe) with per-sound volume, looped audio
- [ ] PWA: vite-plugin-pwa, icons, offline shell
- [ ] Tests for each

## Phase 6: optional / bigger bets

- [ ] Games window: original minesweeper-style puzzle in the app's pixel style
- [ ] Spotify playlist embed in music window
- [ ] Login + sync (todos, settings, favorites) across devices
- [ ] Pixel mascots (frogs) as decorative desktop pets

## Decisions (2026-11-26)

- Video is windowed (`lofi_hiphop_radio.mp4`), wallpaper is the themed grid
- Moss is the default theme
- No login for now (Phase 6 login dropped)
- Use free lofi music + ambient sounds (CC0 / free license)
- Scenes curated to match the app vibe
- Games are in (Phase 6)
