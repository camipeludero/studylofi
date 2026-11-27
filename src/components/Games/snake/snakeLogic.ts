/** Pure snake logic. Cells are indexes into a width × height grid; the snake is head-first. */
export type Dir = "up" | "down" | "left" | "right";
export type SnakeStatus = "ready" | "playing" | "paused" | "over";

export type SnakeGame = {
  width: number;
  height: number;
  snake: number[];
  dir: Dir;
  /** turns pressed since the last step (max 2), so quick double turns aren't lost */
  queue: Dir[];
  food: number;
  score: number;
  status: SnakeStatus;
  /** walls wrap around to the other side */
  wrap: boolean;
};

const OPPOSITE: Record<Dir, Dir> = { up: "down", down: "up", left: "right", right: "left" };

export function placeFood(width: number, height: number, snake: number[], random = Math.random): number {
  const taken = new Set(snake);
  const free: number[] = [];
  for (let i = 0; i < width * height; i++) if (!taken.has(i)) free.push(i);
  return free.length ? free[Math.floor(random() * free.length)]! : -1;
}

export function createSnake(width = 16, height = 16, random = Math.random, wrap = false): SnakeGame {
  const row = Math.floor(height / 2);
  const col = Math.floor(width / 2);
  const snake = [row * width + col, row * width + col - 1, row * width + col - 2];
  return { width, height, snake, dir: "right", queue: [], food: placeFood(width, height, snake, random), score: 0, status: "ready", wrap };
}

/** Queue a turn; reversing into yourself is ignored. */
export function turn(game: SnakeGame, dir: Dir): SnakeGame {
  if (game.status === "over") return game;
  const last = game.queue.at(-1) ?? game.dir;
  if (dir === last || dir === OPPOSITE[last] || game.queue.length >= 2) return game;
  return { ...game, queue: [...game.queue, dir], status: game.status === "ready" ? "playing" : game.status };
}

function nextCell(game: SnakeGame, dir: Dir): number | null {
  const head = game.snake[0]!;
  const x = head % game.width;
  const y = Math.floor(head / game.width);
  const { width: w, height: h } = game;
  const at = (nx: number, ny: number) => {
    if (game.wrap) return ((ny + h) % h) * w + ((nx + w) % w);
    return nx < 0 || nx >= w || ny < 0 || ny >= h ? null : ny * w + nx;
  };
  if (dir === "left") return at(x - 1, y);
  if (dir === "right") return at(x + 1, y);
  if (dir === "up") return at(x, y - 1);
  return at(x, y + 1);
}

/** Advance one tick: move, eat, or crash into a wall or yourself. */
export function step(game: SnakeGame, random = Math.random): SnakeGame {
  if (game.status !== "playing") return game;
  const [dir = game.dir, ...queue] = game.queue;
  const cell = nextCell(game, dir);
  const eats = cell === game.food;
  // the tail moves away this tick unless we eat, so moving into it is allowed
  const body = eats ? game.snake : game.snake.slice(0, -1);
  if (cell === null || body.includes(cell)) return { ...game, dir, queue: [], status: "over" };
  const snake = [cell, ...body];
  if (!eats) return { ...game, snake, dir, queue };
  const food = placeFood(game.width, game.height, snake, random);
  return { ...game, snake, dir, queue, food, score: game.score + 1, status: food === -1 ? "over" : "playing" };
}

/** Tick length in ms: starts relaxed, speeds up as you eat; `factor` > 1 is slower. */
export const speedFor = (score: number, factor = 1) => Math.round(Math.max(70, 160 - score * 4) * factor);
