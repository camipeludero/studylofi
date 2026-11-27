import { describe, expect, it } from "vitest";
import { beesLeft, chord, createBoard, neighbors, placeBees, reveal, toggleFlag, type Board } from "./sweeper";

/** deterministic PRNG */
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};

/** board from a picture: "*" = bee, "." = empty */
function fromPicture(rows: string[]): Board {
  const height = rows.length;
  const width = rows[0]!.length;
  const flat = rows.join("");
  const board = createBoard(width, height, [...flat].filter((ch) => ch === "*").length);
  const cells = board.cells.map((c, i) => ({ ...c, bee: flat[i] === "*" }));
  for (let i = 0; i < cells.length; i++) cells[i]!.adjacent = neighbors(board, i).filter((n) => cells[n]!.bee).length;
  return { ...board, cells, status: "playing" };
}

describe("neighbors", () => {
  it("handles corners, edges and the middle", () => {
    const b = { width: 3, height: 3 };
    expect(neighbors(b, 0).sort()).toEqual([1, 3, 4]);
    expect(neighbors(b, 1).sort()).toEqual([0, 2, 3, 4, 5]);
    expect(neighbors(b, 4)).toHaveLength(8);
  });
});

describe("placeBees", () => {
  it("places the exact number of bees, never on or around the first click", () => {
    for (let seed = 1; seed < 30; seed++) {
      const b = placeBees(createBoard(9, 9, 10), 40, seeded(seed));
      expect(b.cells.filter((c) => c.bee)).toHaveLength(10);
      for (const i of [40, ...neighbors(b, 40)]) expect(b.cells[i]!.bee).toBe(false);
      expect(b.status).toBe("playing");
    }
  });

  it("computes neighbour counts", () => {
    const b = placeBees(createBoard(9, 9, 10), 0, seeded(3));
    b.cells.forEach((c, i) => expect(c.adjacent).toBe(neighbors(b, i).filter((n) => b.cells[n]!.bee).length));
  });

  it("still works when the board is too small for a safe buffer", () => {
    const b = placeBees(createBoard(3, 3, 8), 4, seeded(1));
    expect(b.cells.filter((c) => c.bee)).toHaveLength(8);
    expect(b.cells[4]!.bee).toBe(false);
  });
});

describe("reveal", () => {
  it("first reveal is always safe and opens an area", () => {
    for (let seed = 1; seed < 20; seed++) {
      const b = reveal(createBoard(9, 9, 10), 40, seeded(seed));
      expect(b.status === "playing" || b.status === "won").toBe(true);
      expect(b.cells.filter((c) => c.open).length).toBeGreaterThan(1);
    }
  });

  it("flood-opens empty cells and stops at numbers", () => {
    const b = reveal(fromPicture(["....", "....", "...*"]), 0);
    const open = b.cells.map((c) => (c.open ? "o" : "-")).join("");
    expect(open).toBe("oooo" + "oooo" + "ooo-");
    expect(b.status).toBe("won");
  });

  it("stepping on a bee loses and shows all bees", () => {
    const b = reveal(fromPicture(["*..", "...", "..*"]), 0);
    expect(b.status).toBe("lost");
    expect(b.stung).toBe(0);
    expect(b.cells[8]!.open).toBe(true);
  });

  it("ignores flagged, open cells and finished games", () => {
    let b = toggleFlag(fromPicture(["*..", "..."]), 2);
    expect(reveal(b, 2)).toEqual(b);
    b = reveal(fromPicture(["*.."]), 0);
    expect(reveal(b, 2)).toBe(b);
  });

  it("winning flags every bee", () => {
    const b = reveal(fromPicture([".*"]), 0);
    expect(b.status).toBe("won");
    expect(b.cells[1]!.flagged).toBe(true);
    expect(beesLeft(b)).toBe(0);
  });
});

describe("flags and chords", () => {
  it("toggles flags on hidden cells only and counts bees left", () => {
    let b = fromPicture(["*..", "..."]);
    b = toggleFlag(b, 0);
    expect(beesLeft(b)).toBe(0);
    b = toggleFlag(b, 0);
    expect(beesLeft(b)).toBe(1);
    b = reveal(b, 2);
    expect(toggleFlag(b, 2)).toEqual(b);
  });

  it("chording opens the neighbours once the flags match", () => {
    let b = fromPicture(["*..", "...", "..."]);
    b = reveal(b, 4); // a "1"
    expect(b.cells[4]!.adjacent).toBe(1);
    expect(chord(b, 4)).toBe(b); // no flags yet
    b = chord(toggleFlag(b, 0), 4);
    expect(b.status).toBe("won");
  });

  it("a wrong flag makes the chord step on a bee", () => {
    let b = fromPicture(["*..", "...", "..."]);
    b = toggleFlag(reveal(b, 4), 1); // wrong flag
    b = chord(b, 4);
    expect(b.status).toBe("lost");
  });
});
