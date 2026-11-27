import { useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import chevronIcon from "@/assets/icons/chevron.svg";
import heartIcon from "@/assets/icons/heart.svg";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import MaskIcon from "../../Basic/MaskIcon";
import { WindowFooter } from "../../Basic/Window";
import { cleanSnake, PACE_FACTOR, SNAKE_DEFAULTS, SNAKE_OPTIONS_KEY, SNAKE_SIZES, type SnakeOptions } from "../gameOptions";
import { GameOverlay, PadButton } from "../GameParts";
import { useGameLoop } from "../useGameLoop";
import { createSnake, speedFor, step, turn, type Dir, type SnakeGame } from "./snakeLogic";

export const SNAKE_BEST_KEY = "studylofi.snake.best";

const KEYS: Record<string, Dir> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right",
};
// chevron.svg points right
const ROTATE: Record<Dir, string> = { up: "-rotate-90", down: "rotate-90", left: "rotate-180", right: "" };

/** snake.exe: eat the hearts, don't bite yourself. Arrow keys / WASD, space pauses. Options in Settings > games. */
export default function Snake({ random }: { random?: () => number }) {
  const [stored] = useLocalStorage<SnakeOptions>(SNAKE_OPTIONS_KEY, SNAKE_DEFAULTS);
  const options = cleanSnake(stored);
  // new options = a fresh game
  return <Game key={JSON.stringify(options)} options={options} random={random} />;
}

function Game({ options, random }: { options: SnakeOptions; random?: () => number }) {
  const n = SNAKE_SIZES[options.size];
  const fresh = () => createSnake(n, n, random, options.wrap);
  const [game, setGame] = useState<SnakeGame>(fresh);
  const [best, setBest] = useLocalStorage<number>(SNAKE_BEST_KEY, 0);
  const board = useRef<HTMLDivElement>(null);

  const apply = (next: SnakeGame) => {
    if (next.status === "over" && next.score > best) setBest(next.score);
    setGame(next);
  };
  useGameLoop(game.status === "playing", speedFor(game.score, PACE_FACTOR[options.pace]), () => apply(step(game, random)));

  const press = (dir: Dir) => setGame((g) => turn(g, dir));
  const restart = () => {
    setGame({ ...fresh(), status: "playing" });
    board.current?.focus();
  };
  const togglePause = () => setGame((g) => (g.status === "playing" ? { ...g, status: "paused" } : g.status === "paused" ? { ...g, status: "playing" } : g));

  const onKeyDown = (e: KeyboardEvent) => {
    const dir = KEYS[e.key];
    if (dir) press(dir);
    else if (e.key === " " || e.key === "p" || e.key === "P") {
      if (game.status === "over" || game.status === "ready") restart();
      else togglePause();
    } else return;
    e.preventDefault();
  };
  // pause when focus leaves the game (e.g. typing in another window)
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setGame((g) => (g.status === "playing" ? { ...g, status: "paused" } : g));
  };

  const body = new Set(game.snake);
  const head = game.snake[0];

  return (
    <>
      <div className="flex min-h-0 flex-auto flex-col gap-2 overflow-auto p-3 text-ink" onBlur={onBlur}>
        <div className="flex items-center justify-between text-xs">
          <span aria-label="Score">score {game.score}</span>
          <span aria-label="Best score">best {Math.max(best, game.score)}</span>
        </div>

        <div className="fit-board relative" style={{ ["--reserve" as string]: "9rem" }}>
          <div
            ref={board}
            role="application"
            aria-label="Snake board"
            aria-roledescription="game"
            tabIndex={0}
            onKeyDown={onKeyDown}
            className="sunken grid border-2 border-primary bg-surface focus-visible:outline-2 focus-visible:outline-primary"
            style={{ gridTemplateColumns: `repeat(${game.width}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: game.width * game.height }, (_, i) => (
              <div key={i} className="flex aspect-square items-center justify-center">
                {i === head ? (
                  <span data-snake="head" className="size-full bg-ink" />
                ) : body.has(i) ? (
                  <span data-snake="body" className="size-[90%] bg-primary" />
                ) : i === game.food ? (
                  <MaskIcon src={heartIcon} className="size-[80%] text-primary" />
                ) : null}
              </div>
            ))}
          </div>
          {game.status === "ready" && <GameOverlay title="snake" detail="arrow keys or WASD to steer" action="start" onAction={restart} />}
          {game.status === "paused" && <GameOverlay title="paused" action="resume" onAction={() => { togglePause(); board.current?.focus(); }} />}
          {game.status === "over" && <GameOverlay title="game over" detail={`you ate ${game.score} heart${game.score === 1 ? "" : "s"}`} action="play again" onAction={restart} />}
        </div>

        <div className="grid grid-cols-3 justify-items-center gap-1 self-center" role="group" aria-label="Direction pad">
          <span />
          <PadButton label="Up" icon={chevronIcon} iconClass={ROTATE.up} onPress={() => press("up")} />
          <span />
          <PadButton label="Left" icon={chevronIcon} iconClass={ROTATE.left} onPress={() => press("left")} />
          <PadButton label="Down" icon={chevronIcon} iconClass={ROTATE.down} onPress={() => press("down")} />
          <PadButton label="Right" icon={chevronIcon} iconClass={ROTATE.right} onPress={() => press("right")} />
        </div>
      </div>
      <WindowFooter>
        <span className="truncate" role="status">
          {game.status === "playing" ? `length ${game.snake.length} · space pauses` : game.status === "over" ? "bonk!" : "click the board, then use the arrows"}
        </span>
      </WindowFooter>
    </>
  );
}
