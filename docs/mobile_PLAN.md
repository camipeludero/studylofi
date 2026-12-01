# studylofi mobile plan (2026-11-30)

Phones get their own layout: a home screen of live widget tiles (D1 in the mockups, https://claude.ai/artifact/Uy1KqxhXu83ckL5iRchcfQ) plus app icons; every other widget opens full screen as an app. Desktop stays as it is.

## Decisions
- Same app, same data: the phone layout reads and writes the same `studylofi.*` keys, so themes, fonts, settings, todos, habits, pets etc. match desktop and sync through the account with no sync changes
- Phone layout below 640px wide (same breakpoint as today); replaces the current "stacked windows" phone mode
- Home (D1): date + weather, quote, clock, radio play, focus, habits, time-left bars + pet; app icons for the rest
- Apps open full screen with a title bar (back ◀); browser/Android back goes home
- Every theme restyles the phone too: tiles and app bars use the existing theme hooks (`.win`, `.bevel-btn`, `.field`, tokens), not new colors
- Home background: the theme's pattern (dots, grid, stars…), not the animated scene, so tiles stay readable
- Home is editable: "edit widgets" → drag (or arrow keys) to move, ✕ to hide, + to add back; layout synced (`studylofi.phone.home`)
- On phones each app keeps its own settings behind ⚙ (music, clock, habits, weather, games, video); the phone's Settings app holds only global ones (themes, scene, fonts)
- Second home page: later

## 1. Shared state first
- [x] Lift the pomodoro into a `PomodoroProvider` (one timer for the window, the focus tile and the tab title) — `src/components/Pomodoro/PomodoroContext.tsx` (+ tests: a second consumer sees the same countdown; keeps running when the window closes)
- [x] Check other widget state that lives inside a window (radio + weather prefs in context; weather readings via shared `useConditions`; pets/habits/todos via storage hooks)

## 2. Shell switch — `src/phone/`
- [x] `App.tsx`: same providers; renders `PhoneShell` when `(max-width: 639px)`, else `Desktop`
- [ ] Remove the non-floating branch from `Desktop.tsx` / `Window.tsx` once the phone shell covers it
- [x] `PhoneShell.tsx`: home or one open app; open app kept in `history.state` so back works; device-only, nothing new synced
- [ ] Safe-area insets (`env(safe-area-inset-*)`), `h-dvh`, no horizontal scroll

## 3. Home tiles — `src/phone/tiles/`
- [x] `Tile.tsx`: bordered tile with offset shadow, theme-styled; tap target opens its app
- [x] `DateWeatherTile`: week strip (Monday first), date, temp + condition from `WeatherContext`; tap → weather app
- [x] `QuoteTile`: daily quote (`dailyIndex`); tap → quotes
- [x] `ClockTile`: big clock, respects 12/24h; tap → clock
- [x] `RadioTile`: retro CD player (`music.exe` title bar, mood art, mood + station dropdowns, volume, ◀◀ ▶ ❚❚ ▶▶)
- [x] `ImagesTile`: your pictures in an `image.jpg` frame, ◀ ▶ to flip
- [x] Edit mode: move (drag / keys), hide, add back — `homeLayout.ts` (+ test), `EditableTile.tsx`
- [x] Resize: ⤡ cycles small / wide / big (per tile what fits); radio small = compact player, habits big = up to 8, images and quote big = taller; saved with the layout
- [x] Per-app settings behind ⚙ — `AppScreen.tsx`, `Settings/sections.tsx`
- [x] `CalendarTile`: today's date + today's Google Calendar events (when connected); big adds a mini month; tap → calendar
- [x] `FocusTile`: countdown, phase, focused task, start/pause from the shared pomodoro
- [x] `HabitsTile`: today's habits, tick from home (same `tick()` + coins); tap title → habits app
- [x] `TimeLeftTile`: week + year progress bars (pure helper + test)
- [x] `PetTile`: active pet sprite + status bars (food / fun / energy) + mood; tap → pet app
- [x] App icon grid: todo, sketch, images, video, pet, settings, account, about + games folder, from `WIDGETS`
- [ ] Notes icon (after the notes app below)

## 4. Apps full screen — `src/phone/AppScreen.tsx`
- [x] Title bar (◀ back, `name.exe`), body renders the widget's `Component` at full size (container queries already scale them)
- [ ] Check each widget at 360–430px wide: todo, habits, pomodoro, radio, video, images, sketch, games (on-screen pads), pet, settings, account
- [ ] Sticky notes: a notes app listing notes as cards (add / edit / color / delete), same `studylofi.notes`
- [x] Games submenu → games app with a list of games

## 5. Pet on phone
- [ ] No roaming desktop pet; pet lives in its tile (with status bars) and app; focus-done cheer shows on the tile

## 6. Tests
- [x] Shell picks phone vs desktop by width
- [x] Open app / back (button and `popstate`)
- [x] Tiles read and write the same keys as desktop widgets (tick a habit on home → `studylofi.habits`; saved theme applies)
- [x] Shared pomodoro: start on the tile, window shows it running
- [x] Time-left helper

## Later
- [ ] Second home page (D3)
- [ ] Dock with favorite apps
- [ ] PWA polish for phones (theme-color per theme, splash)
