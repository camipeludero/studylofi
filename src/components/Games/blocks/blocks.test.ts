import { describe, expect, it } from "vitest";
import { bag, createBlocks, drop, fits, hardDrop, HEIGHT, landing, levelOf, move, rotate, rotateShape, spawn, WIDTH, type BlocksGame } from "./blocks";

const first = () => 0;
const playing = (over: Partial<BlocksGame> = {}): BlocksGame => ({ ...createBlocks(first), status: "playing", ...over });
const empty = () => Array<number>(WIDTH * HEIGHT).fill(0);

describe("block logic", () => {
  it("a bag holds each of the seven pieces once", () => {
    expect([...bag()].sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("moves sideways but not through walls", () => {
    let g = playing({ piece: spawn(2) });
    for (let i = 0; i < 10; i++) g = move(g, -1);
    expect(g.piece.x).toBe(0);
    for (let i = 0; i < 10; i++) g = move(g, 1);
    expect(g.piece.x).toBe(WIDTH - 2);
  });

  it("rotating four times returns to the start; a turn into the wall nudges", () => {
    const line = spawn(1).cells;
    expect(rotateShape(rotateShape(rotateShape(rotateShape(line))))).toEqual(line);
    const vertical = { ...spawn(1), cells: rotateShape(line), x: -2 }; // column at x=0
    expect(fits(empty(), vertical)).toBe(true);
    const turned = rotate(playing({ piece: vertical }));
    expect(fits(turned.board, turned.piece)).toBe(true);
    expect(turned.piece.cells).not.toEqual(vertical.cells);
  });

  it("drops a row per tick and locks on the floor, bringing the next piece", () => {
    const g = playing({ piece: spawn(2), queue: [3, 4, 5, 6, 7, 1, 2, 3] });
    expect(drop(g).piece.y).toBe(1);
    const landed = hardDrop(g);
    expect(landed.board.filter(Boolean)).toHaveLength(4);
    expect(landed.piece.kind).toBe(3);
    expect(landed.score).toBe((HEIGHT - 2) * 2);
  });

  it("the ghost shows where the piece lands", () => {
    expect(landing(playing({ piece: spawn(2) })).y).toBe(HEIGHT - 2);
  });

  it("clears full rows and scores them", () => {
    const board = empty();
    // bottom two rows full except two columns where a square fits
    for (let y = HEIGHT - 2; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) if (x < 4 || x > 5) board[y * WIDTH + x] = 5;
    const g = hardDrop(playing({ board, piece: spawn(2) }));
    expect(g.lines).toBe(2);
    expect(g.board.every((c) => c === 0)).toBe(true);
    expect(g.score).toBe((HEIGHT - 2) * 2 + 300);
  });

  it("ends when a new piece has no room", () => {
    const board = empty();
    // everything below row 2 is full except the last column, so nothing clears
    for (let y = 2; y < HEIGHT; y++) for (let x = 0; x < WIDTH - 1; x++) board[y * WIDTH + x] = 1;
    const g = hardDrop(playing({ board, piece: spawn(2) }));
    expect(g.status).toBe("over");
  });

  it("levels go up every 10 rows", () => {
    expect(levelOf(0)).toBe(1);
    expect(levelOf(25)).toBe(3);
  });
});
