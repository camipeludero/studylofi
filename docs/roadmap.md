# studylofi roadmap

Source: Figma moodboard `studylofi` (moodboard, icons, themes, widgets, scenes, settings, wireframe pages).

Target experience (wireframe): a retro desktop. Themed wallpaper or original animated scene, draggable `.exe` windows, a taskbar with Start menu, open-window tabs and a clock. Music is internet radio (`radio.exe`); YouTube lives in its own player window, optionally as the wallpaper.

## Feature inventory (from Figma)

| Area | In Figma | Status |
| --- | --- | --- |
| Desktop shell | Taskbar: Start, window tabs, clock | done |
| Start menu | Widgets ▸ (Pomodoro, Todo List, Music, Images, Quotes, Weather), Settings, About | done (+ Clock, Video, Games ▸ submenu) |
| Window manager | open/close/minimize/maximize, focus, taskbar restore | done, plus resize + persistence |
| Themes | pink/lilac, classic grey, beige/brown, midnight (stars), moss | done: 6 themes (moss, pink, classic/early Mac, beige, midnight, vaporwave), each restyled from references |
| Scenes | anime, games, cottage-core, nature, city, minimal | done: 6 original animated scenes (one per theme) + YouTube video sets |
| Settings window | tool toggles, themes, scenes | done: collapsible themes, scene, music, fonts, clock, weather, games, video |
| Music player window | URL bar, video, progress + time, like, prev/play-pause/next, shuffle, fullscreen | done, split: `radio.exe` (internet radio, moods, favorites) + `video_player.exe` (YouTube, wallpaper) |
| Pomodoro | pixel clock, play/reset, session/break steppers | done, scales into focus mode; pixel fonts via font picker |
| Todo | checklist, add/clear, footer; ref: progress bar, multiple lists | done: empty state, progress bar, multiple lists |
| Images widget | `image.jpg` window (affirmation poster) | done |
| Quotes widget | "Daily Fortune" quote card | done |
| Weather widget | Start menu + settings | done |
| Clock | taskbar clock + tool toggle | done (widget + 12/24h) |
| Soundboard (ref) | ambient mixer with per-sound volume | dropped |
| Spotify playlist (ref) | paste playlist URL, track list | done as an optional Spotify link (official embed) |
| Habit tracker | (new) | done: `habits.exe` + Settings > habits |
| Games | minesweeper-style reference | done: Bee Sweeper, Pixel Paint, Snake, Block Drop |
| Pixel icons + mascots | pixel icon set, frog mascots | icons done (Figma + pixelarticons + own); mascots live in Pixel Pet |

## Done so far

- [x] Migration: bun, React 19, Vite 8, TypeScript 6, Tailwind v4, ESLint, Vitest; all original bugs fixed
- [x] Phase 1 desktop foundation (below)
- [x] Video wallpaper mode, play/pause/stop, YouTube UI hidden behind a cover
- [x] Resizable windows, double-click title to maximize, focus mode (widgets scale with window size)
- [x] Todo empty state, clear-completed button explained + disabled when nothing to clear
- [x] Phase 2 themes + Settings
- [x] Theme rework from references: moss (olive pixel app), classic (early Macintosh, 1-bit), beige (cream + caramel), midnight (glowing night glass), new vaporwave
- [x] Font dropdown with live previews + custom font URL; Space Mono default
- [x] Start menu pixel icons from Figma
- [x] Fixes: video wallpaper invisible, crash toggling wallpaper after play/pause, stray window scrollbar
- [x] Phase 3 music player: URL bar, progress/seek, scenes, YouTube UI fully hidden (later split into radio + video)
- [x] Windows always fit their content; a resized height is a cap (max-height)
- [x] Thin theme-coloured scrollbars
- [x] Taskbar: show-desktop button, tabs fit their label and never scroll
- [x] Stability: context objects survive dev hot reloads; a crashing background scene falls back to the theme pattern
- [x] Phase 4 widgets: clock, quotes, images, weather
- [x] Settings as collapsible sections (themes, scene, music, fonts, clock, weather, games, video)
- [x] Weather: browser location by default, real place names (OSM reverse geocoding), unit + location in Settings
- [x] Background scenes: default scene per theme, overridable; all original procedural canvas scenes (Phase 7)
- [x] About credit links to GitHub
- [x] Internet radio + optional Spotify link; YouTube in its own player
- [x] Phase 6 games: Bee Sweeper, Pixel Paint, Snake, Block Drop, in Start > Games, with options in Settings > games
- [x] Original pixel snowflake favicon restored; app icons traced from it
- [x] Todo: multiple lists, edit tasks
- [x] Pixel pets: adopt up to 4, care, coins from focus/todos, shop, pets live on the taskbar
- [x] Optional accounts (Neon Auth + Data API): Google or email sign-in, desk syncs across devices, taskbar sync chip, delete my account, account.exe on first visit; see `docs/accounts_PLAN.md`
- [x] Clock: date format dropdown + show date toggle
- [x] Settings: options with more than 2 choices use dropdowns (shared `Select`)
- [x] Scene thumbnails show one image; minimal video set removed
- [x] Sticky notes on the desktop; to-do reorder, due dates, focus a task in the pomodoro
- [x] Pets: accessories to wear, rug and lamp, drag things on the floor, cheer when focus ends, capybara
- [x] Games: Sudoku, Double Up; Sketch (free-hand paint) widget
- [x] Maximized windows fit the screen and stay on top
- [x] Habit tracker (`habits.exe`): daily or weekday habits, streaks, this-week view (Monday first), edited in Settings > habits, ticks merge across devices, coins; see `docs/habits_PLAN.md`

## Phase 1: desktop foundation ✅

- [x] Window manager: `windowsReducer` (open, close, minimize, restore, focus/z-order, move) + context; persist open/minimized/positions to localStorage
- [x] Widget registry: `{ id, title ("pomodoro.exe"), component, defaultPosition, width, minSize }`
- [x] `Window` reads state from manager (z-index on focus, taskbar-driven minimize, maximize)
- [x] Taskbar: Start button, one tab per open window (click = focus/minimize toggle), live clock
- [x] Start menu: Widgets submenu opens/focuses windows; About entry; close on outside click / Esc
- [x] Grid wallpaper background
- [x] Mobile: windows become full-width stacked sheets, taskbar stays
- [x] Resize from right/bottom/corner with min sizes; sizes persist
- [x] Maximize = focus mode: content scales with window width (container queries)
- [x] Tests: reducer, resize math, taskbar + start menu, persistence

## Phase 2: themes, settings, about ✅

- [x] Theme tokens as CSS variables (`--color-bar`, `--color-ink`, ...) switched by `data-theme` on `<html>`; Tailwind utilities read them
- [x] Themes: moss (default), pink, classic, beige, midnight, vaporwave; per-theme structure (bevels, glow, shadows) via hook classes
- [x] Font dropdown with live previews: Space Mono (default) + pixel fonts (VT323, DotGothic16, Silkscreen, Tiny5, Jersey 10, Press Start 2P), sizes evened out with font-size-adjust; custom font from a Google Fonts link or font file URL
- [x] Classic theme styled as early Macintosh (1-bit, dithered desktop, pinstriped title bars); was Windows 95 before
- [x] Start menu pixel icons from Figma
- [x] Settings window: theme swatches, font dropdown (+ custom font URL), video-as-wallpaper toggle (tool toggles removed; Start menu handles widgets)
- [x] Start menu: Settings entry
- [x] About window ("Made with ♥ by Cami", links)
- [x] Respect `prefers-reduced-motion`
- [x] Saved theme applied before first paint (no flash)
- [x] Tests: theme persistence + switching + fallback, toggles hide/show widgets
- [x] Scene picker in Settings (phase 3)

## Phase 3: music player window ✅

- [x] Video in its own window (`video_player.exe`); music became `radio.exe` (see Music → internet radio)
- [x] Fullscreen button promotes the video to wallpaper (persisted, resumes position)
- [x] Play/pause, stop, prev/next, volume/mute
- [x] YouTube UI hidden: controls off, click/hover cover, thumbnail until real playback (no spinner/start/end screens), iframe cropped to hide title bar + logo
- [x] URL bar: paste any YouTube link (watch, youtu.be, embed, live, shorts, music, t=/start=)
- [x] Progress bar with elapsed time + seek (LIVE for streams), now-playing title
- [x] ~~Shuffle, like/favorites in the video player~~ removed when video and music were split (station favorites live in radio)
- [x] Scenes: lofi, anime, games, cottage-core, nature, city, minimal + favorites; embeddability checked via oEmbed; picker in Settings
- [x] Scene videos auto-advance when they end; pasted videos loop
- [x] Media Session metadata + actions (best effort: YouTube's iframe may own the OS session)
- [x] Tests: URL parser, shuffle/navigation, favorites, progress/seek/live, scene picker
- [x] Fixes: crash on scene change (video data undefined while loading), player content cut off (video shrinks instead of scrolling; music min size raised)

## Phase 4: new widgets ✅

- [x] Clock widget (big clock scales with window; 12/24h setting shared with taskbar clock)
- [x] Quotes widget: original gentle lines, same quote all day (local midnight), refresh button
- [x] Images widget: Figma "it is all a part of the process" poster + your own images (IndexedDB, 10 MB limit), browse/remove
- [x] Weather widget: Open-Meteo (no key), browser location by default (city search fallback), place names via OSM Nominatim, °C/°F + location in Settings, refresh every 15 min, pixelarticons icons (+ derived cloud-rain)
- [x] All four in Start > Widgets with Figma/pixelarticons icons
- [x] Tests: daily quote picker, weather code → icon mapping, image store, widget flows with stubbed network/geolocation

## Phase 5: upgrades to existing tools ✅

- [x] Pomodoro: notifications on phase end, remaining time in tab title, Space to start/stop, persist lengths
- [x] Todo: progress bar (n / total), hide progress, delete all (confirm click)
- [x] Todo: multiple lists (tabs, + to add, double-click or menu to rename, delete with confirm; old todos migrate into "today")
- [~] Soundboard window: dropped (decided against)
- [x] PWA: vite-plugin-pwa (auto-update), pixel app icon + generated sizes, offline app shell, cached fonts (verify with a production build)
- [x] Tests for pomodoro, todo, lists and radio upgrades

## Music → internet radio (2026-11-26)

- [x] Music widget (`radio.exe`) plays internet radio: 28 curated https stations from radio-browser.info in 6 moods (lofi, chillhop, jazz, ambient, synthwave, classical) + favorite stations
- [x] Mood picker with pixelarticons icons, station list, favorites in Settings > music; volume + mute in the widget
- [x] Video player independent from music: YouTube link bar, title, progress, play/pause, stop, volume, wallpaper; video sets in Settings > video
- [x] Spotify evaluated: embeds give full songs only to logged-in desktop listeners (30 s previews otherwise) and can't be restyled; the full SDK needs Premium for every listener and is capped at 5 users. Not used.
- [x] Removed the third-party "rainy window" scene; all scenes are now original (drawn in code)
- [x] Broken streams replaced after fetching every station (0R and SomaFM removed)
- [x] Custom Spotify link in Settings > music → "spotify" mood with Spotify's official embed (limits explained inline)
- [x] More moods: afro house, bossa nova, electronic (streams verified); 9 moods, 41 stations
- [x] YouTube link field restyled like the Spotify link (title, current link, play button)
- [x] Video link field and video sets in Settings > video; Lofi Girl's current stream (rFZHOHl-L8A)
- [x] Music widget split from video, then music became radio; `radio.exe` footer fixed

## Phase 6: bigger bets ✅

- [x] Games: Bee Sweeper (`bee_sweeper.exe`), an original garden minesweeper-style puzzle (3 sizes, best times, keyboard + flag mode)
- [x] Bee Sweeper classic-style layout (counter / face / timer, coloured numbers); board size in Settings > games
- [x] Pixel Paint (`pixel_paint.exe`): colour-by-number pixel art with 4 original 16×16 pictures (cozy mug, moon, plant, strawberry), drag painting, per-picture progress
- [x] Snake (`snake.exe`): eat hearts, speeds up, best score; arrows / WASD or on-screen pad, pauses when unfocused
- [x] Block Drop (`block_drop.exe`): original falling-blocks puzzle (next piece, ghost, levels, best score, touch buttons)
- [x] Start menu: games in their own Games ▸ submenu; each widget declares its menu group
- [x] Pixel Paint: 4 more original pictures (mushroom, cassette, sleepy cat, rain cloud) and progress thumbnails in the picker
- [x] Settings > games: Snake board size / speed / wrapping walls; Block Drop speed / landing outline
- [x] Spotify link embed in the music window (done with the radio work)
- [x] Pixel Pet (`pixel_pet.exe`): virtual pet with 4 original sprites (frog, bunny, lop dachshund, ginger cat); food / fun / energy drift in real time (capped while away), feed / play / pet / sleep, blink + bob animations, mood bubbles
- [x] Pet lives on the desktop: walks along the taskbar, idles, chases its ball, sits on its cushion, eats at its bowl, sleeps in its house; click to cuddle, double-click opens the window; "lives on the desktop" toggle
- [x] Coins (10 per finished focus session, 2 per task done once, 5 per daily visit) and a shop: food bowl, ball, cushion, plant, little house
- [x] Growing up: care earns xp; baby → kid → grown, the pet gets bigger
- [x] New side-view sprites with two walking frames (frog, bunny, dachshund, ginger cat), drawn from shapes with an automatic outline
- [x] Toys you can use: fill the bowl (hungriest pet eats), kick the ball (nearest pet chases, +fun), call a pet to the cushion (rest, +energy), water the plant (wiggle)
- [x] More pets: adopt up to 4 (first free, then 100 coins each), switch between them in the window, all roam the desktop

## Phase 7: more scenes (background art) ✅

- [x] Infrastructure: registry, theme defaults ("auto"), image + looping video layer, reduced-motion still, picker with credits
- [x] moss: rainy arches (original, procedural), the moss default; the third-party rainy window video was removed
- [x] moss: chalk cliffs, original procedural coastal scene at 320x180 (a row of white chalk cliffs seen side-on across a turquoise bay, grassy headland with gorse in front; cumulus, surf, sea glints, gulls, wind in the grass tufts); in the picker (moss default moved to rainy arches on 2026-11-27)
- [x] hill tower: original procedural RPG-style vista at 320x180 (stone tower with a red pointed roof on a knoll, dirt path, river through rolling valleys and hedgerows, snowy range, big tree framing the right; golden light, violet shadows; cumulus, pennant, birds, butterflies, river glints, rustling and falling leaves); in the picker, no theme default yet
- [x] synth city: original procedural synthwave fly-over at 640x360 (twice the usual resolution, 30 fps) (camera glides forward over an endless 3D block city projected to pixels, toward a huge magenta-to-peach sun; static far skyline and a ring of mid-rise blocks bridging it to the moving city, window lights shuffling; backlit buildings in front of the sun; pink/lilac/cyan windows over dark glass, floor slabs and columns, setback tiers, rooftop tanks, AC units and blinking antenna beacons, stars); vaporwave default since 2026-11-27
- [x] rainy arches: original procedural canvas scene (rain, glass drops, lantern, fireflies); permission-free alternative to moss
- [x] midnight: night harbor, original procedural canvas scene (stars, shooting star, drifting clouds, city lights, boat, pier lamps, water reflection); the midnight default
- [x] vaporwave: neon city, original procedural canvas scene (searchlights, glyph neon signs + ticker, flickering windows, flying cars); removed 2026-11-27
- [x] vaporwave: vapor wave, original procedural great-wave scene at 320x180 (traced wave silhouette, outlined foam with curling claws + spray, sun reflection, scrolling striped sun, Mt Fuji, bobbing swells)
- [x] beige: dusk wires, original procedural canvas scene (towering clouds, birds hopping between power lines, passing train, town lights)
- [x] pink: pink sunset, original procedural canvas scene (streak clouds, sun glitter path, gulls, steaming mug, fairy lights)
- [x] classic: 1-bit garden, original procedural canvas scene (dithered rainbow, smiling clouds, windmill, chimney smoke, bees, worm); removed 2026-11-27, classic uses its pattern

## Open issues

- [ ] Settings window layout reported broken after picking the afro house mood (footer mid-window, blank space below); not reproduced in Chrome at desktop/phone sizes. Waiting on browser + window state
- [ ] Verify the PWA with a production build (offline shell, install)

## What's next

- Phone layout (widget home + full-screen apps, same data and sync): `docs/mobile_PLAN.md`
- Go live: `docs/go_live_PLAN.md` (own Google OAuth client, turn off Allow Localhost, publish the privacy policy)
- Batches 1 + 2 (notes, to-do upgrades, pet extras, sudoku, Double Up, Sketch): `docs/next_features_PLAN.md`, done

## Later (planned 2026-11-27)

### Backgrounds
- [ ] Improve the existing scenes (detail, motion, color per theme)
- [ ] More original pixel-art backgrounds; refresh the picker
- [ ] Find suitable images (CC0 / explicitly free to use, credited) and give each theme its own default background
- [ ] Check every theme against its default (contrast with windows, taskbar and the desktop pets)

### Pets
- [x] Better sprites: new frog and cat (32×24), improved dog, bunny and capybara; six poses each (idle, walk, sit, sleep, eat, happy); coats for cats and dachshunds; bigger on the desktop. Generated by `scripts/pets/build.py`
- [ ] Better interactions with the things on the floor: going in and out of the house, sleeping inside, sitting on the rug, using the lamp at night, playing with toys together
- [x] Accessories line up on every pose (placed from the eye)

### Ideas
- [ ] Bigger 32×32 Pixel Paint pictures
- [ ] More games
- [ ] Focus stats (minutes focused per day/week, streaks)
- [ ] Keyboard shortcuts (space start/pause, N new task, Esc close)

## Decisions (2026-11-26)

- Music = internet radio (`radio.exe`); video = YouTube (`video_player.exe`), independent; optional video wallpaper
- (2026-11-27) For studying and working, not only studying. Name stays "studylofi" ("lofi desk" was tried and reverted: lofidesk.vercel.app is taken). Storage keys keep the `studylofi.` prefix so saved data survives
- Moss is the default theme
- (2026-11-27) Optional accounts, free tiers only: Neon Auth (Google + email) + Data API; the app stays fully usable without signing in
- Use free lofi music + ambient sounds (CC0 / free license)
- Scenes curated to match the app vibe
- Games are in (Phase 6); all original names and art (no trademarked names or copied looks)
- No copyrighted assets: scenes, icons and game art are original, CC0 or MIT
- Maximize = focus mode (content scales), windows resizable
- Each theme can restyle structure (bevels, glow, shadows), not just colors
- Font is independent of theme; Space Mono default, pixel fonts + custom URL optional
- Windows fit content; dragging height only caps it (can't stretch past content)
- Videos in a set auto-advance; pasted videos loop
- "Scenes" = desktop background art, all original (drawn in code); YouTube video sets live in Settings > video
- Each theme has a default scene; Settings can override
- Weather location: browser location by default; place names from OpenStreetMap
- Radio stations are curated by hand and every stream is verified before adding; Spotify only as an optional user link (embed limits)
