# studylofi habit tracker plan (2026-11-30)

`habits.exe` in Start > Widgets. Small daily habits (drink water, read 20 min, stretch), tick them off each day, see streaks and this week (Monday first) at a glance. Habits are edited in Settings > habits. Same patterns as todo: pure logic file + tests, synced key, coins for the pet shop.

## Decisions
- Daily habits only (every day, or chosen weekdays); counts and "n× per week" later
- One tick per habit per day; past 6 days can be fixed (forgot to tick yesterday)
- Days are local calendar days (`YYYY-MM-DD`)
- Ticks sync across devices: each tick has a timestamp and `studylofi.habits` is merged per habit / per day instead of last-write-wins (`src/sync/combine.ts`)
- Adding and editing (rename, weekdays, drag to reorder, archive, delete) live in Settings; the window only ticks
- Days earlier this week can be ticked even before the habit was added (moves its start back)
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
- [x] `Habits.tsx`: due-today rows with checkbox, name, streak; "not today" group; progress bar + "edit" (opens Settings > habits) at the bottom
- [x] `HabitRow.tsx`: this week Mon–Sun as lettered squares, click to fix a past day
- [x] Empty state points to Settings; Settings offers one-click suggestions
- [x] Registered in `src/desktop/widgets.ts` (`habits.exe`, pixel calendar icon)

## Settings — `src/components/Settings/HabitSettings.tsx`
- [x] Rename, weekday toggles (all on = every day), drag to reorder (arrow keys on the grip), archive/unarchive, delete with confirm click, add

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
