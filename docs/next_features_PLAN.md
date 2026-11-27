# studylofi next features plan (2026-11-27)

Six features, built one at a time (tests + commit each). All art and names original; every new saved key goes in `src/sync/keys.ts` (synced unless it's device-only).

## Batch 1

### Sticky notes (`notes.exe`, Start > Widgets)
- [x] Notes model: add / edit / recolor / delete, newest first — `src/components/Notes/noteLogic.ts` (+ test)
- [x] Window: grid of colored notes, textarea each, color dots, delete — `src/components/Notes/Notes.tsx` (+ test)
- [x] Register widget + icon — `src/desktop/windowsReducer.ts`, `src/desktop/widgets.ts`, `src/assets/icons/notes.svg`
- [x] Synced key `studylofi.notes`

### To-do upgrades
- [x] Reorder tasks: drag, plus move up/down buttons for keyboard — `src/components/TodoList/todos.ts`, `TodoItem.tsx`
- [x] Due date per task, shown as "today" / "tomorrow" / "overdue" / date — `todos.ts`, `TodoItem.tsx`
- [x] "Focus on this": the pomodoro shows the chosen task — `src/components/Pomodoro/Pomodoro.tsx`, synced key
- [x] Tests — `src/components/TodoList/todos.test.ts`, `Todo.test.tsx`

### Pet extras
- [x] Hats / accessories (party hat, beanie, flower, crown, bow) in the shop, worn on the sprite (window + desktop) — `src/components/Games/pet/accessories.ts`
- [x] More things: rug, lamp (click to turn on/off)
- [x] Pets hop with a heart when a focus session ends
- [x] Tests — pet test files

## Batch 2

### Sudoku (Start > Games)
- [ ] Generator with a unique solution, 3 difficulties — `src/components/Games/sudoku/sudoku.ts` (+ test)
- [ ] Board: select cell, number pad + keyboard, pencil notes, mistakes check, best times — `Sudoku.tsx` (+ test)
- [ ] Difficulty dropdown in Settings > games

### Merge-tiles game (original name, the 2048 mechanic)
- [ ] Slide + merge logic, spawn, win/lose — `src/components/Games/merge/` (+ test)
- [ ] Board with arrow keys + swipe, best score; original look

### Free-hand paint (`sketch.exe`, classic paint-program layout, original look)
- [ ] Canvas with pencil, brush, eraser, fill, line, rectangle, ellipse, picker; color palette; brush sizes; undo
- [ ] Save as PNG (download); drawing kept on this device (device-only key)
- [ ] Tests for tool logic (flood fill, shapes)
