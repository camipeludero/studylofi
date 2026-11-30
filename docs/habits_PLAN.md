# studylofi habit tracker plan (2026-11-30)

`habits.exe` in Start > Widgets. Small daily habits (drink water, read 20 min, stretch), tick them off each day, see streaks and the last week at a glance. Habits are edited in Settings > habits. Same patterns as todo: pure logic file + tests, synced key, coins for the pet shop.

## Decisions
- Daily habits only (every day, or chosen weekdays); counts and "n× per week" later
- One tick per habit per day; past 6 days can be fixed (forgot to tick yesterday)
- Days are local calendar days (`YYYY-MM-DD`)
- Ticks sync across devices: each tick has a timestamp and `studylofi.habits` is merged per habit / per day instead of last-write-wins (`src/sync/combine.ts`)
- Editing (rename, weekdays, order, archive, delete) lives in Settings; the window ticks and can add
- No per-habit colors; theme colors only

## Model — `src/components/Habits/habitLogic.ts` (+ test)
- [x] `Habit = { id, name, days, start, order, archived, deleted, t, ticks: { [day]: { done, t } } }`; deletes kept as tombstones so they sync
- [x] add / rename / setDays / archive / remove / move / toggleDay (drops ticks older than 400 days)
- [x] `isDue`, `canTick`, `streak` (today undone doesn't break it, days not due are skipped), `todayProgress`
- [x] `cleanHabits` for broken storage; `mergeHabits` for sync
- [x] Day helpers `src/lib/days.ts` (`dayKey`, `addDays`, `weekday`; DST-safe)

## Sync
- [x] Synced key `studylofi.habits`
- [x] `merge()` takes per-key combiners; habits combine both copies (newer edit per habit, newer tick per day) — `src/sync/merge.ts`, `combine.ts` (+ tests)

## Window — `src/components/Habits/`
- [x] `Habits.tsx`: progress bar, due-today rows with checkbox, name, streak; "not today" group; add field; "edit" opens Settings with the habits section open
- [x] `HabitRow.tsx`: last 7 days as squares, click to fix a past day
- [x] Empty state with one-click suggestions
- [x] Registered in `src/desktop/widgets.ts` (`habits.exe`, pixel calendar icon)

## Settings — `src/components/Settings/HabitSettings.tsx`
- [x] Rename, weekday toggles (all on = every day), move up/down, archive/unarchive, delete with confirm click, add

## Rewards
- [x] +2 coins per habit ticked (once per habit per day), +5 when all of today's habits are done; shop copy mentions it

## Tests
- [x] `habitLogic.test.ts`, `Habits.test.tsx` (window + settings), `merge.test.ts` combiners
- [ ] Check it in the browser on each theme (window, Settings section, phone width)

## Later
- [ ] Month heatmap per habit when maximized
- [ ] Count habits (8 glasses) and "n× per week" targets
- [ ] Link with pomodoro: a habit auto-ticks after n focus minutes
- [ ] Reminders via notifications
- [ ] Stats: completion % per week, together with "Focus stats" in the roadmap
