import { useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import chevronIcon from "@/assets/icons/chevron.svg";
import refreshIcon from "@/assets/icons/refresh.svg";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { WindowFooter } from "../../Basic/Window";
import { BLOCKS_DEFAULTS, BLOCKS_OPTIONS_KEY, cleanBlocks, PACE_FACTOR, type BlocksOptions } from "../gameOptions";
import { GameOverlay, PadButton } from "../GameParts";
import { useGameLoop } from "../useGameLoop";
import { createBlocks, drop, hardDrop, HEIGHT, landing, levelOf, move, rotate, shapeOf, speedFor, WIDTH, type BlocksGame } from "./blocks";

export const BLOCKS_BEST_KEY = "studylofi.blocks.best";

/** soft, theme-independent colours so every piece stays distinct */
const COLORS = ["", "#6fb7c9", "#e8c26a", "#b48ead", "#8fbf7f", "#e57f6e", "#6c8ebf", "#e9a35b"];
const BEVEL = "inset 2px 2px rgb(255 255 255 / 0.35), inset -2px -2px rgb(0 0 0 / 0.25)";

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

/** block_drop.exe: fit the falling pieces into full rows. ←→ move, ↑ turn, ↓ drop, space slams. */
export default function BlockDrop({ random }: { random?: () => number }) {
  const [stored] = useLocalStorage<BlocksOptions>(BLOCKS_OPTIONS_KEY, BLOCKS_DEFAULTS);
  const options = cleanBlocks(stored);
  // pace changes start a new game; the ghost toggle doesn't need one
  return <Game key={options.pace} options={options} random={random} />;
}

function Game({ options, random }: { options: BlocksOptions; random?: () => number }) {
  const [game, setGame] = useState<BlocksGame>(() => createBlocks(random));
  const [best, setBest] = useLocalStorage<number>(BLOCKS_BEST_KEY, 0);
  const board = useRef<HTMLDivElement>(null);
  const playing = game.status === "playing";

  const apply = (next: BlocksGame) => {
    if (next.status === "over" && next.score > best) setBest(next.score);
    setGame(next);
  };
  useGameLoop(playing, speedFor(game.lines, PACE_FACTOR[options.pace]), () => apply(drop(game, random)));

  const restart = () => {
    setGame({ ...createBlocks(random), status: "playing" });
    board.current?.focus();
  };
  const setPaused = (paused: boolean) =>
    setGame((g) => (paused && g.status === "playing" ? { ...g, status: "paused" } : !paused && g.status === "paused" ? { ...g, status: "playing" } : g));

  const actions = {
    left: () => apply(move(game, -1)),
    right: () => apply(move(game, 1)),
    turn: () => apply(rotate(game)),
    down: () => apply(drop(game, random)),
    slam: () => apply(hardDrop(game, random)),
  };
  const KEYS: Record<string, () => void> = {
    ArrowLeft: actions.left, a: actions.left, A: actions.left,
    ArrowRight: actions.right, d: actions.right, D: actions.right,
    ArrowUp: actions.turn, w: actions.turn, W: actions.turn,
    ArrowDown: actions.down, s: actions.down, S: actions.down,
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === " ") {
      if (playing) actions.slam();
      else if (game.status === "paused") setPaused(false);
      else restart();
    } else if (e.key === "p" || e.key === "P") setPaused(playing);
    else if (KEYS[e.key]) KEYS[e.key]!();
    else return;
    e.preventDefault();
  };
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setPaused(true);
  };

  // the board with the falling piece and its landing ghost drawn in
  const cells = [...game.board];
  const ghost = new Set<number>();
  if (game.status !== "ready") {
    const land = landing(game);
    if (options.ghost) for (const [x, y] of land.cells) ghost.add((land.y + y) * WIDTH + land.x + x);
    for (const [x, y] of game.piece.cells) if (game.piece.y + y >= 0) cells[(game.piece.y + y) * WIDTH + game.piece.x + x] = game.piece.kind;
  }
  const next = game.queue[0]!;

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col gap-2 overflow-auto p-3 text-ink" onBlur={onBlur}>
        <div className="flex gap-3">
          {/* maximized: the 1:2 board never gets taller than the window */}
          <div className="relative mx-auto min-w-0 flex-1" style={{ maxWidth: "calc((100cqb - 6rem) * 0.5)" }}>
            <div
              ref={board}
              role="application"
              aria-label="Block Drop board"
              aria-roledescription="game"
              tabIndex={0}
              onKeyDown={onKeyDown}
              className="sunken grid border-2 border-primary bg-surface focus-visible:outline-2 focus-visible:outline-primary"
              style={{ gridTemplateColumns: `repeat(${WIDTH}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${HEIGHT}, auto)` }}
            >
              {cells.map((kind, i) => (
                <div
                  key={i}
                  data-kind={kind || undefined}
                  className={`aspect-square ${!kind && ghost.has(i) ? "border border-dashed border-primary/60" : ""}`}
                  style={kind ? { background: COLORS[kind], boxShadow: BEVEL } : undefined}
                />
              ))}
            </div>
            {game.status === "ready" && <GameOverlay title="block drop" detail="fill rows to clear them" action="start" onAction={restart} />}
            {game.status === "paused" && <GameOverlay title="paused" action="resume" onAction={() => { setPaused(false); board.current?.focus(); }} />}
            {game.status === "over" && <GameOverlay title="game over" detail={`${game.score} points · ${game.lines} rows`} action="play again" onAction={restart} />}
          </div>

          <div className="flex w-16 shrink-0 flex-col gap-3">
            <div>
              <span className="text-[0.625rem] tracking-wider text-primary uppercase">next</span>
              <div className="sunken mt-1 grid aspect-square grid-cols-4 grid-rows-4 border-2 border-primary bg-surface p-1" aria-label="Next piece" data-next={next}>
                {Array.from({ length: 16 }, (_, i) => {
                  const on = shapeOf(next).some(([x, y]) => y * 4 + x === i);
                  return <div key={i} style={on ? { background: COLORS[next], boxShadow: BEVEL } : undefined} />;
                })}
              </div>
            </div>
            <Stat label="score" value={game.score} />
            <Stat label="rows" value={game.lines} />
            <Stat label="level" value={levelOf(game.lines)} />
            <Stat label="best" value={Math.max(best, game.score)} />
          </div>
        </div>

        <div className="flex justify-center gap-1" role="group" aria-label="Controls">
          <PadButton label="Move left" icon={chevronIcon} iconClass="rotate-180" onPress={actions.left} />
          <PadButton label="Turn" icon={refreshIcon} onPress={actions.turn} />
          <PadButton label="Move right" icon={chevronIcon} onPress={actions.right} />
          <PadButton label="Drop" icon={chevronIcon} iconClass="rotate-90" onPress={actions.down} />
          <PadButton label="Slam down" icon={chevronIcon} iconClass="rotate-90 scale-y-150" onPress={actions.slam} />
        </div>
      </div>
      <WindowFooter>
        <span className="truncate" role="status">
          {playing ? "↑ turns · space slams · P pauses" : game.status === "over" ? "the stack reached the top" : "click the board, then use the arrows"}
        </span>
      </WindowFooter>
    </>
  );
}
