import { describe, expect, it } from "vitest";
import { createSnake, placeFood, speedFor, step, turn, type SnakeGame } from "./snakeLogic";

const first = () => 0;
const playing = (over: Partial<SnakeGame> = {}): SnakeGame => ({ ...createSnake(8, 8, first), status: "playing", ...over });

describe("snake logic", () => {
  it("starts as a 3-long snake facing right with food off the body", () => {
    const g = createSnake(8, 8, first);
    expect(g.snake).toEqual([36, 35, 34]);
    expect(g.snake).not.toContain(g.food);
    expect(g.status).toBe("ready");
  });

  it("moves one cell per step", () => {
    const g = step(playing({ food: 0 }));
    expect(g.snake).toEqual([37, 36, 35]);
  });

  it("the first turn starts the game; reversing is ignored", () => {
    const g = createSnake(8, 8, first);
    expect(turn(g, "left")).toBe(g);
    const up = turn(g, "up");
    expect(up.status).toBe("playing");
    expect(step(up).snake[0]).toBe(28);
  });

  it("queues two quick turns so neither is lost", () => {
    const g = turn(turn(playing({ food: 0 }), "up"), "left");
    const a = step(g);
    const b = step(a);
    expect(a.snake[0]).toBe(28);
    expect(b.snake[0]).toBe(27);
  });

  it("eating grows the snake, scores and places new food", () => {
    const g = step(playing({ food: 37 }), first);
    expect(g.snake).toEqual([37, 36, 35, 34]);
    expect(g.score).toBe(1);
    expect(g.snake).not.toContain(g.food);
  });

  it("hitting a wall ends the game", () => {
    const g = playing({ snake: [39, 38, 37], food: 0 });
    expect(step(g).status).toBe("over");
  });

  it("biting yourself ends the game, but chasing your tail doesn't", () => {
    // a 2×2 loop: head at 9 moving up into 1 which is the tail (moves away)
    const loop = playing({ snake: [9, 10, 2, 1], dir: "left", queue: ["up"], food: 63 });
    expect(step(loop).status).toBe("playing");
    const bite = playing({ snake: [9, 10, 2, 1, 0], dir: "left", queue: ["up"], food: 63 });
    expect(step(bite).status).toBe("over");
  });

  it("food goes on a free cell", () => {
    expect(placeFood(2, 2, [0, 1, 2], first)).toBe(3);
    expect(placeFood(2, 2, [0, 1, 2, 3], first)).toBe(-1);
  });

  it("speeds up as you eat", () => {
    expect(speedFor(10)).toBeLessThan(speedFor(0));
    expect(speedFor(1000)).toBe(70);
  });

  it("with wrapping walls the snake comes out the other side", () => {
    const g = { ...playing({ snake: [39, 38, 37], food: 0 }), wrap: true };
    expect(step(g).snake[0]).toBe(32);
    const up = { ...playing({ snake: [3, 11, 19], dir: "up" as const, food: 63 }), wrap: true };
    expect(step(up).snake[0]).toBe(59);
  });

  it("pace scales the tick length", () => {
    expect(speedFor(0, 1.5)).toBe(240);
    expect(speedFor(0, 0.65)).toBe(104);
  });
});
