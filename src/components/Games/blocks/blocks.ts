/** Pure falling-blocks logic. The board is width × height cells: 0 = empty, n = piece kind n. */
export const WIDTH = 10;
export const HEIGHT = 20;

export type Kind = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Shape = [number, number][];
export type Piece = { kind: Kind; cells: Shape; x: number; y: number };
export type BlocksStatus = "ready" | "playing" | "paused" | "over";

export type BlocksGame = {
  board: number[];
  piece: Piece;
  /** upcoming kinds; the first is shown as "next" */
  queue: Kind[];
  score: number;
  lines: number;
  status: BlocksStatus;
};

/** the seven four-cell shapes, as [x, y] offsets */
const SHAPES: Record<Kind, Shape> = {
  1: [[0, 1], [1, 1], [2, 1], [3, 1]],
  2: [[0, 0], [1, 0], [0, 1], [1, 1]],
  3: [[1, 0], [0, 1], [1, 1], [2, 1]],
  4: [[1, 0], [2, 0], [0, 1], [1, 1]],
  5: [[0, 0], [1, 0], [1, 1], [2, 1]],
  6: [[0, 0], [0, 1], [1, 1], [2, 1]],
  7: [[2, 0], [0, 1], [1, 1], [2, 1]],
};

/** a shuffled set of all seven kinds, so droughts are short */
export function bag(random = Math.random): Kind[] {
  const kinds: Kind[] = [1, 2, 3, 4, 5, 6, 7];
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j]!, kinds[i]!];
  }
  return kinds;
}

export const spawn = (kind: Kind): Piece => ({ kind, cells: SHAPES[kind], x: kind === 2 ? 4 : 3, y: 0 });

export const shapeOf = (kind: Kind) => SHAPES[kind];

export function fits(board: number[], piece: Piece): boolean {
  return piece.cells.every(([cx, cy]) => {
    const x = piece.x + cx;
    const y = piece.y + cy;
    return x >= 0 && x < WIDTH && y < HEIGHT && (y < 0 || board[y * WIDTH + x] === 0);
  });
}

/** Rotate clockwise within the shape's bounding box (squares don't turn). */
export function rotateShape(cells: Shape): Shape {
  const size = Math.max(...cells.flat()) + 1;
  return cells.map(([x, y]) => [size - 1 - y, x]);
}

export function createBlocks(random = Math.random): BlocksGame {
  const [first, ...queue] = [...bag(random), ...bag(random)];
  return { board: Array(WIDTH * HEIGHT).fill(0), piece: spawn(first!), queue, score: 0, lines: 0, status: "ready" };
}

export const levelOf = (lines: number) => Math.floor(lines / 10) + 1;
/** gravity in ms per row; `factor` > 1 is slower */
export const speedFor = (lines: number, factor = 1) => Math.round(Math.max(90, 700 - (levelOf(lines) - 1) * 60) * factor);
const LINE_POINTS = [0, 100, 300, 500, 800];

function moved(game: BlocksGame, piece: Piece): BlocksGame {
  return fits(game.board, piece) ? { ...game, piece } : game;
}

export const move = (game: BlocksGame, dx: number) =>
  game.status === "playing" ? moved(game, { ...game.piece, x: game.piece.x + dx }) : game;

export function rotate(game: BlocksGame): BlocksGame {
  if (game.status !== "playing" || game.piece.kind === 2) return game;
  const cells = rotateShape(game.piece.cells);
  // nudge sideways if the turn would hit a wall or a block
  for (const dx of [0, -1, 1, -2, 2]) {
    const next = { ...game.piece, cells, x: game.piece.x + dx };
    if (fits(game.board, next)) return { ...game, piece: next };
  }
  return game;
}

/** Fix the piece into the board, clear full rows and bring in the next piece. */
function lock(game: BlocksGame, random: () => number): BlocksGame {
  const board = [...game.board];
  for (const [cx, cy] of game.piece.cells) {
    const y = game.piece.y + cy;
    if (y < 0) return { ...game, status: "over" };
    board[y * WIDTH + game.piece.x + cx] = game.piece.kind;
  }
  const rows: number[][] = [];
  for (let y = 0; y < HEIGHT; y++) rows.push(board.slice(y * WIDTH, (y + 1) * WIDTH));
  const kept = rows.filter((r) => r.some((c) => c === 0));
  const cleared = HEIGHT - kept.length;
  const nextBoard = [...Array<number>(cleared * WIDTH).fill(0), ...kept.flat()];

  const [kind, ...rest] = game.queue;
  const queue = rest.length < 7 ? [...rest, ...bag(random)] : rest;
  const piece = spawn(kind!);
  const lines = game.lines + cleared;
  const score = game.score + LINE_POINTS[cleared]! * levelOf(game.lines);
  return { ...game, board: nextBoard, piece, queue, lines, score, status: fits(nextBoard, piece) ? "playing" : "over" };
}

/** One row down, locking when it lands. */
export function drop(game: BlocksGame, random = Math.random): BlocksGame {
  if (game.status !== "playing") return game;
  const down = { ...game.piece, y: game.piece.y + 1 };
  return fits(game.board, down) ? { ...game, piece: down } : lock(game, random);
}

/** Where the piece would land (the ghost outline). */
export function landing(game: BlocksGame): Piece {
  let piece = game.piece;
  while (fits(game.board, { ...piece, y: piece.y + 1 })) piece = { ...piece, y: piece.y + 1 };
  return piece;
}

/** Drop straight down and lock; 2 points per row skipped. */
export function hardDrop(game: BlocksGame, random = Math.random): BlocksGame {
  if (game.status !== "playing") return game;
  const piece = landing(game);
  return lock({ ...game, piece, score: game.score + (piece.y - game.piece.y) * 2 }, random);
}
