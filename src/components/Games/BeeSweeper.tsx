import { useState, type KeyboardEvent, type MouseEvent } from "react";
import bugIcon from "@/assets/icons/game/bug.svg";
import flagIcon from "@/assets/icons/game/flag.svg";
import skullIcon from "@/assets/icons/game/skull.svg";
import smileIcon from "@/assets/icons/game/smile.svg";
import sunglassesIcon from "@/assets/icons/moods/sunglasses.svg";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { useNow } from "@/hooks/useNow";
import { formatDuration } from "@/lib/time";
import MaskIcon from "../Basic/MaskIcon";
import { WindowFooter } from "../Basic/Window";
import { BEST_KEY, DIFFICULTY_KEY, isDifficulty } from "./gameStorage";
import { beesLeft, chord, createBoard, DIFFICULTIES, reveal, toggleFlag, type Board, type Cell, type Difficulty } from "./sweeper";


/** a distinct colour per number, as in the genre (theme-independent so they stay readable) */
const NUMBER_COLORS = ["", "#2b6cd4", "#2f8f3a", "#d23c3c", "#283c8c", "#8c2828", "#22857f", "#333333", "#777777"];
const COUNTER = "sunken min-w-[3.25ch] bg-ink px-1 py-0.5 text-center text-sm leading-none tracking-wider text-surface tabular-nums";
const pad3 = (n: number) => (n < 0 ? `-${String(-n).padStart(2, "0")}` : String(Math.min(n, 999)).padStart(3, "0"));

const newBoard = (d: Difficulty) => createBoard(DIFFICULTIES[d].width, DIFFICULTIES[d].height, DIFFICULTIES[d].bees);

function describeCell(cell: Cell, index: number, width: number) {
  const where = `row ${Math.floor(index / width) + 1}, column ${(index % width) + 1}`;
  if (!cell.open) return `${where}: ${cell.flagged ? "flagged" : "hidden"}`;
  if (cell.bee) return `${where}: bee`;
  return `${where}: ${cell.adjacent ? `${cell.adjacent} bee${cell.adjacent > 1 ? "s" : ""} nearby` : "empty"}`;
}

/** bee_sweeper.exe: find every bee hiding in the garden. Board size lives in Settings > games. */
export default function BeeSweeper({ random }: { random?: () => number }) {
  const [stored] = useLocalStorage<Difficulty>(DIFFICULTY_KEY, "small");
  const difficulty: Difficulty = isDifficulty(stored) ? stored : "small";
  // remount on size change: a fresh game for the new board
  return <Game key={difficulty} difficulty={difficulty} random={random} />;
}

function Game({ difficulty, random }: { difficulty: Difficulty; random?: () => number }) {
  const [best, setBest] = useLocalStorage<Partial<Record<Difficulty, number>>>(BEST_KEY, {});
  const [board, setBoard] = useState<Board>(() => newBoard(difficulty));
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [endedAt, setEndedAt] = useState<number | null>(null);
  const [flagMode, setFlagMode] = useState(false);
  const now = useNow(1000);

  const elapsed = startedAt ? Math.floor(((endedAt ?? now.getTime()) - startedAt) / 1000) : 0;
  const finished = board.status === "won" || board.status === "lost";

  const newGame = () => {
    setBoard(newBoard(difficulty));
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

  const face = board.status === "won" ? sunglassesIcon : board.status === "lost" ? skullIcon : smileIcon;
  const status =
    board.status === "won"
      ? `you found every bee! ${formatDuration(elapsed)}${best[difficulty] !== undefined ? ` · best ${formatDuration(best[difficulty]!)}` : ""}`
      : board.status === "lost"
        ? "bzzz… you got stung. try again!"
        : board.status === "ready"
          ? "the first click is always safe"
          : flagMode
            ? "flag mode: tap to mark bees"
            : "right-click (or the flag) marks a bee";

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col gap-2 overflow-auto p-3 text-ink">
        {/* classic layout: bees left · reset face · timer */}
        <div className="sunken grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-2 border-primary p-1.5">
          <span className={`${COUNTER} justify-self-start`} aria-label="Bees left">
            {pad3(beesLeft(board))}
          </span>
          <button type="button" className="bevel-btn flex size-8 items-center justify-center border-2 border-primary bg-surface" aria-label="New game" onClick={newGame}>
            <MaskIcon src={face} className="size-5 text-primary" />
          </button>
          <div className="flex items-center gap-1.5 justify-self-end">
            <button
              type="button"
              className={`bevel-btn flex size-6 items-center justify-center border-2 border-primary ${flagMode ? "bg-highlight" : "bg-surface"}`}
              aria-label="Flag mode"
              title="Flag mode: tap to mark bees"
              aria-pressed={flagMode}
              onClick={() => setFlagMode((f) => !f)}
            >
              <MaskIcon src={flagIcon} className="size-3.5 text-primary" />
            </button>
            <span className={COUNTER} aria-label="Time">
              {pad3(elapsed)}
            </span>
          </div>
        </div>

        <div
          role="group"
          aria-label="Garden"
          className="sunken fit-board grid border-2 border-primary"
          style={{ gridTemplateColumns: `repeat(${board.width}, minmax(0, 1fr))`, ["--reserve" as string]: "7rem" }}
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
                className={`flex aspect-square min-w-0 items-center justify-center text-[clamp(0.625rem,3.5cqmin,1.5rem)] leading-none font-bold ${
                  cell.open
                    ? `border border-dotted border-primary/40 ${stung ? "bg-primary" : "bg-highlight"}`
                    : "bevel-btn border-2 border-primary bg-surface"
                }`}
              >
                {cell.open && cell.bee ? (
                  <MaskIcon src={bugIcon} className={`size-[70%] ${stung ? "text-surface" : "text-ink"}`} />
                ) : cell.open && cell.adjacent > 0 ? (
                  <span style={{ color: NUMBER_COLORS[cell.adjacent] }}>{cell.adjacent}</span>
                ) : cell.flagged ? (
                  <MaskIcon src={flagIcon} className="size-[60%] text-primary" />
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
