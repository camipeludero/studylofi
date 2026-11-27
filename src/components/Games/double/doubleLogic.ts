/** Double Up: a 4×4 board of numbers; equal neighbours slide together into their double. 0 = empty. */
export const SIZE = 4;
export type Board = number[];
export type Dir = "left" | "right" | "up" | "down";
export type DoubleGame = { board: Board; score: number; over: boolean };

/** Merge one line toward its start: [2,2,4,0] → [4,4,0,0] (each tile merges once per move). */
export function slideLine(line: number[]): { line: number[]; gained: number } {
  const tiles = line.filter(Boolean);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] === tiles[i + 1]) {
      out.push(tiles[i]! * 2);
      gained += tiles[i]! * 2;
      i++;
    } else out.push(tiles[i]!);
  }
  while (out.length < line.length) out.push(0);
  return { line: out, gained };
}

/** Cell indexes of each line, listed from the side the tiles slide toward. */
function lines(dir: Dir): number[][] {
  const idx = (x: number, y: number) => y * SIZE + x;
  const r = Array.from({ length: SIZE }, (_, k) => k);
  if (dir === "left") return r.map((y) => r.map((x) => idx(x, y)));
  if (dir === "right") return r.map((y) => r.map((x) => idx(SIZE - 1 - x, y)));
  if (dir === "up") return r.map((x) => r.map((y) => idx(x, y)));
  return r.map((x) => r.map((y) => idx(x, SIZE - 1 - y)));
}

export function slide(board: Board, dir: Dir): { board: Board; gained: number; moved: boolean } {
  const next = [...board];
  let gained = 0;
  for (const cells of lines(dir)) {
    const res = slideLine(cells.map((i) => board[i]!));
    cells.forEach((i, k) => (next[i] = res.line[k]!));
    gained += res.gained;
  }
  return { board: next, gained, moved: next.some((v, i) => v !== board[i]) };
}

/** A new 2 (or, 1 time in 10, a 4) in a random empty cell. */
export function spawn(board: Board, random = Math.random): Board {
  const empty = board.flatMap((v, i) => (v ? [] : [i]));
  if (!empty.length) return board;
  const next = [...board];
  next[empty[Math.floor(random() * empty.length)]!] = random() < 0.9 ? 2 : 4;
  return next;
}

export const canMove = (board: Board) => (["left", "right", "up", "down"] as Dir[]).some((d) => slide(board, d).moved);

export function newDouble(random = Math.random): DoubleGame {
  return { board: spawn(spawn(Array(SIZE * SIZE).fill(0), random), random), score: 0, over: false };
}

/** One move: slide, add a tile, check for game over. No change if nothing can slide that way. */
export function play(game: DoubleGame, dir: Dir, random = Math.random): DoubleGame {
  if (game.over) return game;
  const s = slide(game.board, dir);
  if (!s.moved) return game;
  const board = spawn(s.board, random);
  return { board, score: game.score + s.gained, over: !canMove(board) };
}

export const bestTile = (board: Board) => Math.max(0, ...board);

const isPow2 = (n: unknown) => typeof n === "number" && (n === 0 || (n >= 2 && Number.isInteger(Math.log2(n))));

export function restoreDouble(v: unknown): DoubleGame | null {
  const g = v as Partial<DoubleGame> | null;
  if (!g || !Array.isArray(g.board) || g.board.length !== SIZE * SIZE || !g.board.every(isPow2)) return null;
  const score = typeof g.score === "number" && g.score >= 0 ? g.score : 0;
  return { board: g.board, score, over: !canMove(g.board) };
}
