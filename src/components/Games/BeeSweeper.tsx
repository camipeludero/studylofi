import { useState, type KeyboardEvent, type MouseEvent } from "react";
import bugIcon from "@/assets/icons/game/bug.svg";
import flagIcon from "@/assets/icons/game/flag.svg";
import refreshIcon from "@/assets/icons/refresh.svg";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useNow } from "@/hooks/useNow";
import { formatDuration } from "@/lib/time";
import MaskIcon from "../Basic/MaskIcon";
import { WindowFooter } from "../Basic/Window";
import { beesLeft, chord, createBoard, DIFFICULTIES, reveal, toggleFlag, type Board, type Cell, type Difficulty } from "./sweeper";

export const DIFFICULTY_KEY = "studylofi.games.difficulty";
export const BEST_KEY = "studylofi.games.best";

const SMALL_BTN = "bevel-btn flex h-7 items-center justify-center gap-1 border-2 border-primary bg-surface px-2 text-xs text-ink";
const NUMBER_COLORS = ["", "text-primary", "text-ink", "text-ink font-bold"];

const newBoard = (d: Difficulty) => createBoard(DIFFICULTIES[d].width, DIFFICULTIES[d].height, DIFFICULTIES[d].bees);
const isDifficulty = (v: unknown): v is Difficulty => typeof v === "string" && v in DIFFICULTIES;

function describeCell(cell: Cell, index: number, width: number) {
  const where = `row ${Math.floor(index / width) + 1}, column ${(index % width) + 1}`;
  if (!cell.open) return `${where}: ${cell.flagged ? "flagged" : "hidden"}`;
  if (cell.bee) return `${where}: bee`;
  return `${where}: ${cell.adjacent ? `${cell.adjacent} bee${cell.adjacent > 1 ? "s" : ""} nearby` : "empty"}`;
}

/** bee_sweeper.exe: find every bee hiding in the garden. Original minesweeper-style puzzle. */
export default function BeeSweeper({ random }: { random?: () => number }) {
  const [stored, setStored] = useLocalStorage<Difficulty>(DIFFICULTY_KEY, "small");
  const difficulty: Difficulty = isDifficulty(stored) ? stored : "small";
  const [best, setBest] = useLocalStorage<Partial<Record<Difficulty, number>>>(BEST_KEY, {});
  const [board, setBoard] = useState<Board>(() => newBoard(difficulty));
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [flagMode, setFlagMode] = useState(false);
  const now = useNow(1000);

  const elapsed = startedAt ? Math.floor(((endedAt ?? now.getTime()) - startedAt) / 1000) : 0;
  const finished = board.status === "won" || board.status === "lost";

  const newGame = (d: Difficulty = difficulty) => {
    setStored(d);
    setBoard(newBoard(d));
    setStartedAt(null);
    setEndedAt(null);
  };

  // `t` (epoch ms) comes from the event handler, keeping this function free of impure calls
  const play = (index: number, asFlag: boolean, t: number) => {
    if (finished) return;
    const cell = board.cells[index]!;
    const next = asFlag ? toggleFlag(board, index) : cell.open ? chord(board, index) : reveal(board, index, random);
    if (next === board) return;
    if (board.status === "ready" && next.status !== "ready") setStartedAt(t);
    if (next.status === "won" || next.status === "lost") {
      setEndedAt(t);
      const secs = Math.floor((t - (startedAt ?? t)) / 1000);
      if (next.status === "won" && (best[difficulty] === undefined || secs < best[difficulty]!)) {
        setBest({ ...best, [difficulty]: secs });
      }
    }
    setBoard(next);
  };

  // arrow keys move between cells; F flags the focused cell
  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = Number((e.target as HTMLElement).dataset.index);
    if (Number.isNaN(index)) return;
    if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      play(index, true, Date.now());
      return;
    }
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -board.width, ArrowDown: board.width };
    const delta = moves[e.key];
    if (delta === undefined) return;
    const target = index + delta;
    const sameRow = Math.abs(delta) !== 1 || Math.floor(target / board.width) === Math.floor(index / board.width);
    if (target < 0 || target >= board.cells.length || !sameRow) return;
    e.preventDefault();
    (e.currentTarget.querySelector(`[data-index="${target}"]`) as HTMLElement | null)?.focus();
  };

  const status =
    board.status === "won"
      ? `you found every bee! ${formatDuration(elapsed)}${best[difficulty] !== undefined ? ` · best ${formatDuration(best[difficulty]!)}` : ""}`
      : board.status === "lost"
        ? "bzzz… you got stung. try again!"
        : board.status === "ready"
          ? "the first click is always safe"
          : flagMode
            ? "flag mode: tap to mark bees"
            : "right-click (or flag mode) marks a bee";

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col gap-2 overflow-auto p-3 text-ink">
        <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
          <span className="flex items-center gap-1" aria-label="Bees left">
            <MaskIcon src={bugIcon} className="size-4 text-primary" />
            {beesLeft(board)}
          </span>
          <button type="button" className={SMALL_BTN} aria-label="New game" onClick={() => newGame()}>
            <MaskIcon src={refreshIcon} className="size-4" />
          </button>
          <span aria-label="Time">{formatDuration(elapsed)}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1" role="radiogroup" aria-label="Board size">
            {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={d === difficulty}
                className={`${SMALL_BTN} ${d === difficulty ? "bg-highlight!" : ""}`}
                onClick={() => newGame(d)}
              >
                {DIFFICULTIES[d].label}
              </button>
            ))}
          </div>
          <button type="button" className={SMALL_BTN} aria-pressed={flagMode} onClick={() => setFlagMode((f) => !f)}>
            <MaskIcon src={flagIcon} className="size-4 text-primary" />
            flag
          </button>
        </div>

        <div
          role="group"
          aria-label="Garden"
          className="grid gap-px"
          style={{ gridTemplateColumns: `repeat(${board.width}, minmax(0, 1fr))` }}
          onKeyDown={onGridKeyDown}
        >
          {board.cells.map((cell, i) => {
            const stung = board.stung === i;
            return (
              <button
                key={i}
                type="button"
                data-index={i}
                aria-label={describeCell(cell, i, board.width)}
                disabled={finished && !cell.open && !cell.flagged}
                onClick={() => play(i, flagMode, Date.now())}
                onContextMenu={(e: MouseEvent) => {
                  e.preventDefault();
                  play(i, true, Date.now());
                }}
                className={`flex aspect-square min-w-0 items-center justify-center text-[clamp(0.625rem,3.5cqi,1.5rem)] leading-none ${
                  cell.open
                    ? `sunken border border-primary/30 ${stung ? "bg-primary text-surface" : "bg-highlight"}`
                    : "bevel-btn border-2 border-primary bg-surface"
                }`}
              >
                {cell.open && cell.bee ? (
                  <MaskIcon src={bugIcon} className={`size-[70%] ${stung ? "text-surface" : "text-primary"}`} />
                ) : cell.open && cell.adjacent > 0 ? (
                  <span className={NUMBER_COLORS[Math.min(cell.adjacent, 3)]}>{cell.adjacent}</span>
                ) : cell.flagged ? (
                  <MaskIcon src={flagIcon} className="size-[65%] text-primary" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
      <WindowFooter>
        <span className="truncate" role="status">
          {status}
        </span>
      </WindowFooter>
    </>
  );
}
