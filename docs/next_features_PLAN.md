# studylofi next features plan (2026-11-27)

Six features, built one at a time (tests + commit each). All art and names original; every new saved key goes in `src/sync/keys.ts` (synced unless it's device-only).

## Batch 1

### Sticky notes (on the desktop, Start > Widgets > Sticky Note)
- [x] Notes model: add / edit / recolor / move / raise / delete — `src/components/Notes/noteLogic.ts` (+ test)
- [x] Notes live on the desktop (not a window): drag by the top strip, ⋯ menu for color + delete, under the windows — `src/components/Notes/StickyNotes.tsx` (+ test)
- [x] Start menu entry adds a note — `src/desktop/StartMenu.tsx`, `src/components/Notes/notesStore.ts`
- [x] Synced key `studylofi.notes` (text, color, position)

### To-do upgrades
- [x] Reorder tasks: drag, plus move up/down buttons for keyboard — `src/components/TodoList/todos.ts`, `TodoItem.tsx`
- [x] Due date per task, shown as "today" / "tomorrow" / "overdue" / date — `todos.ts`, `TodoItem.tsx`
- [x] "Focus on this": the pomodoro shows the chosen task — `src/components/Pomodoro/Pomodoro.tsx`, synced key
- [x] Tests — `src/components/TodoList/todos.test.ts`, `Todo.test.tsx`

### Pet extras
- [x] Hats / accessories (party hat, beanie, flower, crown, bow) in the shop, worn on the sprite (window + desktop) — `src/components/Games/pet/accessories.ts`
- [x] More things: rug, lamp (click to turn on/off)
- [x] Pets hop with a heart when a focus session ends
- [x] Drag things on the floor (or arrow keys) to place them; remembered and synced (`studylofi.pet.places`) — `src/components/Games/pet/FloorItem.tsx`
- [x] Tests — pet test files

## Batch 2

### Sudoku (Start > Games)
- [x] Generator with a unique solution, 3 difficulties — `src/components/Games/sudoku/sudokuLogic.ts` (+ test)
- [x] Board: select cell, number pad + keyboard, pencil notes, clashes marked, timer, best times, game saved — `Sudoku.tsx`, `sudokuGame.ts` (+ tests)
- [x] Level dropdown in Settings > games

### Double Up (merge tiles, original name and look)
- [x] Slide + merge logic, spawn, game over — `src/components/Games/double/doubleLogic.ts` (+ test)
- [x] Board with arrow keys, swipe and a touch pad; score, best tile, best score; game saved; own palette, no target tile — `DoubleUp.tsx` (+ test)

### Free-hand paint (`sketch.exe`, classic paint-program layout, original look)
- [x] 256×192 pixel canvas with pencil, brush, eraser, fill, line, rectangle, ellipse, color picker; 24-color palette; 4 brush sizes; undo/redo (buttons + ctrl+z) — `src/components/Sketch/`
- [x] Save as PNG (download); drawing kept on this device, run-length encoded (device-only `studylofi.sketch`)
- [x] Tests for tool logic (flood fill, lines, shapes, storage) and the window
