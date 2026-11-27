import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import chevronIcon from "@/assets/icons/chevron.svg";
import refreshIcon from "@/assets/icons/refresh.svg";
import { readStorage, useLocalStorage, writeStorage } from "@/hooks/useLocalStorage";
import MaskIcon from "../../Basic/MaskIcon";
import { WindowFooter } from "../../Basic/Window";
import { GameOverlay, PadButton } from "../GameParts";
import { bestTile, newDouble, play, restoreDouble, SIZE, type Dir, type DoubleGame } from "./doubleLogic";

export const DOUBLE_GAME_KEY = "studylofi.double.game";
export const DOUBLE_BEST_KEY = "studylofi.double.best";

/** One soft color per value (2, 4, 8…), cycling past the end; dark text on all of them. */
const TILE = [
  "#e8e2f4",
  "#d9c8ef",
  "#bcd9ef",
  "#a9d6cf",
  "#c4e6c1",
  "#e6ecaa",
  "#f7e9a0",
  "#f6c6a8",
  "#f2a7b0",
  "#e5a0c8",
  "#c9a6e8",
  "#9fb4ec",
];
const BEVEL = "inset 2px 2px rgb(255 255 255 / 0.45), inset -2px -2px rgb(0 0 0 / 0.18)";
const KEYS: Record<string, Dir> = {
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
};
const SWIPE = 24;

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col">
      <span className="text-[0.625rem] tracking-wider text-primary uppercase">{label}</span>
      <span className="text-sm tabular-nums" aria-label={label}>
        {value}
      </span>
    </div>
  );
}

/** double_up.exe: slide the tiles; two equal numbers join into their double. */
export default function DoubleUp({ random }: { random?: () => number }) {
  const [game, setGame] = useState<DoubleGame>(
    () => restoreDouble(readStorage<unknown>(DOUBLE_GAME_KEY, null)) ?? newDouble(random),
  );
  const [best, setBest] = useLocalStorage<number>(DOUBLE_BEST_KEY, 0);
  const board = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => writeStorage(DOUBLE_GAME_KEY, game), [game]);

  const move = (dir: Dir) => {
    const next = play(game, dir, random);
    if (next === game) return;
    if (next.score > best) setBest(next.score);
    setGame(next);
  };
  const restart = () => {
    setGame(newDouble(random));
    board.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const dir = KEYS[e.key];
    if (!dir) return;
    e.preventDefault();
    move(dir);
  };
  const onPointerUp = (e: PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
    move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  };

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col items-center gap-3 overflow-auto p-3 text-ink">
        <div className="fit-board flex justify-between" style={{ ["--reserve" as string]: "11rem" }}>
          <Stat label="Score" value={game.score} />
          <Stat label="Best tile" value={bestTile(game.board)} />
          <Stat label="Best" value={Math.max(best, game.score)} />
        </div>
        <div className="fit-board relative" style={{ ["--reserve" as string]: "11rem" }}>
          <div
            ref={board}
            role="application"
            aria-label="Double Up board"
            aria-roledescription="game"
            tabIndex={0}
            onKeyDown={onKeyDown}
            onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
            onPointerUp={onPointerUp}
            className="sunken grid touch-none gap-1.5 border-2 border-primary bg-highlight/40 p-1.5 focus-visible:outline-2 focus-visible:outline-primary"
            style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(0, 1fr))` }}
          >
            {game.board.map((v, i) => (
              <div
                key={i}
                aria-label={v ? String(v) : "empty"}
                className="grid aspect-square place-items-center border-2 border-primary/30 font-bold tabular-nums"
                style={
                  v
                    ? {
                        background: TILE[(Math.log2(v) - 1) % TILE.length],
                        color: "#2b2b2b",
                        borderColor: "#2b2b2b",
                        boxShadow: BEVEL,
                        fontSize: v >= 1024 ? "clamp(0.7rem,5cqmin,2rem)" : "clamp(0.9rem,7cqmin,3rem)",
                      }
                    : undefined
                }
              >
                {v || ""}
              </div>
            ))}
          </div>
          {game.over && (
            <GameOverlay
              title="no more moves"
              detail={`${game.score} points · best tile ${bestTile(game.board)}`}
              action="play again"
              onAction={restart}
            />
          )}
        </div>
        <div className="grid grid-cols-3 gap-1" role="group" aria-label="Controls">
          <span />
          <PadButton label="Up" icon={chevronIcon} iconClass="-rotate-90" onPress={() => move("up")} />
          <span />
          <PadButton label="Left" icon={chevronIcon} iconClass="rotate-180" onPress={() => move("left")} />
          <PadButton label="Down" icon={chevronIcon} iconClass="rotate-90" onPress={() => move("down")} />
          <PadButton label="Right" icon={chevronIcon} onPress={() => move("right")} />
        </div>
      </div>
      <WindowFooter>
        <span>arrows or swipe</span>
        <button
          type="button"
          aria-label="New game"
          title="New game"
          className="win-btn ml-auto inline-flex size-[22px] items-center justify-center rounded-[3px] border-2 border-border bg-surface p-0.5 text-border"
          onClick={restart}
        >
          <MaskIcon src={refreshIcon} className="size-4" />
        </button>
      </WindowFooter>
    </>
  );
}
