import { useEffect, useState, type KeyboardEvent } from "react";
import refreshIcon from "@/assets/icons/refresh.svg";
import { readStorage, useLocalStorage, writeStorage } from "@/hooks/useLocalStorage";
import { formatCountdown } from "@/lib/time";
import MaskIcon from "../../Basic/MaskIcon";
import { WindowFooter } from "../../Basic/Window";
import { GameOverlay } from "../GameParts";
import { useGameLoop } from "../useGameLoop";
import { conflicts, hasMark, LEVELS, type Level } from "./sudokuLogic";
import {
  erase,
  input,
  isGiven,
  moveSelection,
  newSudoku,
  recordBest,
  restoreSudoku,
  SUDOKU_BEST_KEY,
  SUDOKU_GAME_KEY,
  type Best,
  type SudokuGame,
} from "./sudokuGame";

export const SUDOKU_LEVEL_KEY = "studylofi.sudoku.level";
const CLASH = "#c0392b";
const PAD = "bevel-btn border-2 border-primary bg-surface py-1 text-sm text-ink disabled:opacity-30";
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** sudoku.exe: fill the grid so every row, column and box has 1–9 once. */
export default function Sudoku({ random }: { random?: () => number }) {
  const [stored] = useLocalStorage<Level>(SUDOKU_LEVEL_KEY, "easy");
  const level = LEVELS.includes(stored) ? stored : "easy";
  // a level change (Settings > games) starts a new puzzle
  return <Game key={level} level={level} random={random} />;
}

function Game({ level, random }: { level: Level; random?: () => number }) {
  const [best, setBest] = useLocalStorage<Best>(SUDOKU_BEST_KEY, {});
  const [game, setGameState] = useState<SudokuGame>(() => {
    const restored = restoreSudoku(readStorage<unknown>(SUDOKU_GAME_KEY, null));
    return restored?.level === level ? restored : newSudoku(level, random);
  });

  // saved (and synced) on every move; the clock only every 10 seconds
  const tens = Math.floor(game.elapsed / 10);
  useEffect(() => {
    writeStorage(SUDOKU_GAME_KEY, game);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.values, game.marks, game.pencil, game.done, game.puzzle, tens]);

  const setGame = (next: SudokuGame) => {
    if (next.done && !game.done) setBest(recordBest(best ?? {}, next));
    setGameState(next);
  };
  useGameLoop(!game.done, 1000, () => setGameState((g) => ({ ...g, elapsed: g.elapsed + 1 })));

  const clash = conflicts(game.values);
  const sel = game.selected;
  const selValue = sel === null ? 0 : game.values[sel]!;
  const placed = (n: number) => game.values.filter((v) => v === n).length;

  const onKeyDown = (e: KeyboardEvent) => {
    const n = Number(e.key);
    if (n >= 1 && n <= 9) setGame(input(game, n));
    else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") setGame(erase(game));
    else if (e.key === "n" || e.key === "N") setGame({ ...game, pencil: !game.pencil });
    else if (ARROWS[e.key]) setGame(moveSelection(game, ...ARROWS[e.key]!));
    else return;
    e.preventDefault();
  };

  const restart = () => setGame(newSudoku(level, random));
  const bestTime = best?.[level];

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col items-center gap-2 overflow-auto p-3 text-ink">
        <div className="fit-board relative" style={{ ["--reserve" as string]: "9rem" }}>
          <div
            role="application"
            aria-label="Sudoku board"
            aria-roledescription="game"
            tabIndex={0}
            onKeyDown={onKeyDown}
            className="grid grid-cols-9 border-2 border-primary bg-surface focus-visible:outline-2 focus-visible:outline-primary"
          >
            {game.values.map((v, i) => {
              const x = i % 9;
              const y = Math.floor(i / 9);
              const given = isGiven(game, i);
              const peer =
                sel !== null &&
                (sel % 9 === x ||
                  Math.floor(sel / 9) === y ||
                  (Math.floor(sel / 27) === Math.floor(i / 27) && Math.floor((sel % 9) / 3) === Math.floor(x / 3)));
              const same = selValue !== 0 && v === selValue;
              const bg = i === sel ? "bg-highlight" : same ? "bg-highlight/70" : peer ? "bg-highlight/35" : "";
              const label = `row ${y + 1} column ${x + 1}, ${v ? `${v}${given ? " (given)" : ""}${clash.has(i) ? ", clashes" : ""}` : "empty"}`;
              return (
                <button
                  key={i}
                  type="button"
                  tabIndex={-1}
                  aria-label={label}
                  aria-pressed={i === sel}
                  onClick={() => setGame({ ...game, selected: i })}
                  className={`relative grid aspect-square place-items-center border-primary/40 text-[clamp(0.75rem,5cqmin,2.25rem)] tabular-nums ${bg} ${x % 3 === 2 && x < 8 ? "border-r-2 border-r-primary" : x < 8 ? "border-r" : ""} ${y % 3 === 2 && y < 8 ? "border-b-2 border-b-primary" : y < 8 ? "border-b" : ""} ${given ? "font-bold" : "text-primary"}`}
                  style={clash.has(i) && !given ? { color: CLASH, textDecoration: "underline wavy" } : undefined}
                >
                  {v ? (
                    v
                  ) : game.marks[i] ? (
                    <span
                      aria-hidden="true"
                      className="grid size-full grid-cols-3 text-[clamp(0.4rem,1.6cqmin,0.85rem)] leading-none opacity-80"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => (
                        <span key={m} className="grid place-items-center">
                          {hasMark(game.marks[i]!, m) ? m : ""}
                        </span>
                      ))}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          {game.done && (
            <GameOverlay
              title="solved!"
              detail={`${formatCountdown(game.elapsed)}${bestTime !== undefined ? ` · best ${formatCountdown(bestTime)}` : ""}`}
              action="new puzzle"
              onAction={restart}
            />
          )}
        </div>

        <div className="fit-board grid grid-cols-9 gap-1" style={{ ["--reserve" as string]: "9rem" }} role="group" aria-label="Numbers">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <button
              key={n}
              type="button"
              className={PAD}
              disabled={placed(n) >= 9}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setGame(input(game, n))}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="fit-board flex gap-1" style={{ ["--reserve" as string]: "9rem" }}>
          <button
            type="button"
            className={`${PAD} flex-1 text-xs`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setGame(erase(game))}
          >
            erase
          </button>
          <button
            type="button"
            aria-pressed={game.pencil}
            className={`${PAD} flex-1 text-xs ${game.pencil ? "bg-highlight" : ""}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setGame({ ...game, pencil: !game.pencil })}
          >
            pencil {game.pencil ? "on" : "off"}
          </button>
        </div>
      </div>
      <WindowFooter>
        <span className="tabular-nums" aria-label="Time">
          {game.level} · {formatCountdown(game.elapsed)}
        </span>
        <button
          type="button"
          aria-label="New puzzle"
          title="New puzzle"
          className="win-btn ml-auto inline-flex size-[22px] items-center justify-center rounded-[3px] border-2 border-border bg-surface p-0.5 text-border"
          onClick={restart}
        >
          <MaskIcon src={refreshIcon} className="size-4" />
        </button>
      </WindowFooter>
    </>
  );
}
