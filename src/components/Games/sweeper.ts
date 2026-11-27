/** Bee Sweeper: an original garden-themed take on the minesweeper genre. Pure, immutable game logic. */

export type Cell = { bee: boolean; adjacent: number; open: boolean; flagged: boolean };
export type Status = "ready" | "playing" | "won" | "lost";

export type Board = {
  width: number;
  height: number;
  bees: number;
  cells: Cell[];
  status: Status;
  /** cell that was stepped on when lost */
  stung: number | null;
};

export const DIFFICULTIES = {
  small: { label: "9×9", width: 9, height: 9, bees: 10 },
  medium: { label: "12×12", width: 12, height: 12, bees: 24 },
  large: { label: "16×16", width: 16, height: 16, bees: 40 },
} as const;
export type Difficulty = keyof typeof DIFFICULTIES;

const emptyCell = (): Cell => ({ bee: false, adjacent: 0, open: false, flagged: false });

/** Bees are placed on the first reveal, so the first click is always safe. */
export function createBoard(width: number, height: number, bees: number): Board {
  return { width, height, bees, cells: Array.from({ length: width * height }, emptyCell), status: "ready", stung: null };
}

export function neighbors(board: Pick<Board, "width" | "height">, index: number): number[] {
  const { width, height } = board;
  const x = index % width;
  const y = Math.floor(index / width);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx;
      const ny = y + dy;
      if ((dx || dy) && nx >= 0 && ny >= 0 && nx < width && ny < height) out.push(ny * width + nx);
    }
  }
  return out;
}

/** Places bees anywhere except the first-click cell and its neighbours (so the first click opens an area). */
export function placeBees(board: Board, safe: number, random: () => number = Math.random): Board {
  const forbidden = new Set([safe, ...neighbors(board, safe)]);
  const candidates = board.cells.map((_, i) => i).filter((i) => !forbidden.has(i));
  // small boards may not have room for the buffer: fall back to only protecting the clicked cell
  const pool = candidates.length >= board.bees ? candidates : board.cells.map((_, i) => i).filter((i) => i !== safe);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  const beeSet = new Set(pool.slice(0, board.bees));
  const cells = board.cells.map((c, i) => ({ ...c, bee: beeSet.has(i) }));
  for (let i = 0; i < cells.length; i++) cells[i]!.adjacent = neighbors(board, i).filter((n) => cells[n]!.bee).length;
  return { ...board, cells, status: "playing" };
}

const isWon = (cells: Cell[]) => cells.every((c) => c.bee || c.open);

/** Opens a cell; empty cells flood-open their area. Stepping on a bee loses (all bees are shown). */
export function reveal(board: Board, index: number, random?: () => number): Board {
  if (board.status === "won" || board.status === "lost") return board;
  let current = board.status === "ready" ? placeBees(board, index, random) : board;
  const target = current.cells[index];
  if (!target || target.open || target.flagged) return current;

  const cells = current.cells.map((c) => ({ ...c }));
  if (target.bee) {
    for (const c of cells) if (c.bee) c.open = true;
    return { ...current, cells, status: "lost", stung: index };
  }

  const stack = [index];
  while (stack.length) {
    const i = stack.pop()!;
    const cell = cells[i]!;
    if (cell.open || cell.flagged) continue;
    cell.open = true;
    if (cell.adjacent === 0) stack.push(...neighbors(current, i).filter((n) => !cells[n]!.open));
  }
  current = { ...current, cells };
  return isWon(cells) ? { ...current, status: "won", cells: cells.map((c) => (c.bee ? { ...c, flagged: true } : c)) } : current;
}

/** Clicking an open number whose flags match it opens the remaining neighbours. */
export function chord(board: Board, index: number): Board {
  const cell = board.cells[index];
  if (board.status !== "playing" || !cell?.open || cell.adjacent === 0) return board;
  const around = neighbors(board, index);
  const flags = around.filter((n) => board.cells[n]!.flagged).length;
  if (flags !== cell.adjacent) return board;
  return around.reduce((b, n) => reveal(b, n), board);
}

export function toggleFlag(board: Board, index: number): Board {
  const cell = board.cells[index];
  if (board.status === "won" || board.status === "lost" || !cell || cell.open) return board;
  const cells = board.cells.map((c, i) => (i === index ? { ...c, flagged: !c.flagged } : c));
  return { ...board, cells };
}

export const beesLeft = (board: Board) => board.bees - board.cells.filter((c) => c.flagged).length;
