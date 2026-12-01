import { describe, expect, it } from "vitest";
import {
  beside,
  clampPosition,
  resizeBy,
  createInitialState,
  getActiveId,
  restoreState,
  windowsReducer as reduce,
  type WindowsAction,
  type WindowsState,
} from "./windowsReducer";

const initial = createInitialState(["music", "pomodoro", "todo"]);
const run = (state: WindowsState, ...actions: WindowsAction[]) => actions.reduce(reduce, state);

describe("windowsReducer", () => {
  it("starts with the given windows open, last one active", () => {
    expect(initial.order).toEqual(["music", "pomodoro", "todo"]);
    expect(initial.windows.about.open).toBe(false);
    expect(getActiveId(initial)).toBe("todo");
  });

  it("focus brings a window to the front", () => {
    const s = reduce(initial, { type: "focus", id: "music" });
    expect(s.order).toEqual(["pomodoro", "todo", "music"]);
    expect(getActiveId(s)).toBe("music");
  });

  it("close removes from order; open reopens on top", () => {
    let s = reduce(initial, { type: "close", id: "pomodoro" });
    expect(s.windows.pomodoro.open).toBe(false);
    expect(s.order).toEqual(["music", "todo"]);
    s = reduce(s, { type: "open", id: "pomodoro" });
    expect(s.order).toEqual(["music", "todo", "pomodoro"]);
  });

  it("closing resets minimized and maximized but keeps position", () => {
    const s = run(
      initial,
      { type: "move", id: "todo", position: { x: 5, y: 6 } },
      { type: "toggleMaximize", id: "todo" },
      { type: "close", id: "todo" },
    );
    expect(s.windows.todo).toEqual({
      open: false,
      minimized: false,
      maximized: false,
      position: { x: 5, y: 6 },
      size: null,
    });
  });

  it("minimized windows are skipped when finding the active one", () => {
    const s = reduce(initial, { type: "minimize", id: "todo" });
    expect(getActiveId(s)).toBe("pomodoro");
  });

  it("taskbar: active -> minimize, minimized -> restore, background -> focus", () => {
    let s = reduce(initial, { type: "taskbar", id: "todo" });
    expect(s.windows.todo.minimized).toBe(true);
    s = reduce(s, { type: "taskbar", id: "todo" });
    expect(s.windows.todo.minimized).toBe(false);
    expect(getActiveId(s)).toBe("todo");
    s = reduce(s, { type: "taskbar", id: "music" });
    expect(s.windows.music.minimized).toBe(false);
    expect(getActiveId(s)).toBe("music");
  });

  it("toggleMaximize flips and focuses", () => {
    let s = reduce(initial, { type: "toggleMaximize", id: "music" });
    expect(s.windows.music.maximized).toBe(true);
    expect(getActiveId(s)).toBe("music");
    s = reduce(s, { type: "toggleMaximize", id: "music" });
    expect(s.windows.music.maximized).toBe(false);
  });
});

describe("restoreState", () => {
  it("round-trips a valid state", () => {
    const s = run(
      initial,
      { type: "move", id: "music", position: { x: 10, y: 20 } },
      { type: "resize", id: "music", size: { width: 500, height: 400 } },
      { type: "resize", id: "todo", size: { width: 320 } },
      { type: "open", id: "about" },
    );
    expect(restoreState(JSON.parse(JSON.stringify(s)), initial)).toEqual(s);
  });

  it("falls back on garbage", () => {
    expect(restoreState("nope", initial)).toBe(initial);
    expect(restoreState(null, initial)).toBe(initial);
  });

  it("ignores unknown ids and invalid windows, repairs order", () => {
    const s = restoreState(
      {
        windows: {
          music: { open: false, minimized: false, maximized: false, position: { x: "a", y: 1 }, size: { width: "big" } },
          bogus: { open: true, minimized: false, maximized: false },
          todo: { open: "yes" },
        },
        order: ["bogus", "music", "pomodoro", "pomodoro"],
      },
      initial,
    );
    expect(s.windows.music.open).toBe(false);
    expect(s.windows.music.position).toBeNull();
    expect(s.windows.music.size).toBeNull();
    expect(s.windows.todo).toEqual(initial.windows.todo);
    expect(s.order).toEqual(["pomodoro", "todo"]);
  });
});

describe("clampPosition", () => {
  it("keeps windows reachable inside the desktop", () => {
    const area = { width: 800, height: 600 };
    expect(clampPosition({ x: -50, y: -10 }, area)).toEqual({ x: 0, y: 0 });
    expect(clampPosition({ x: 5000, y: 5000 }, area)).toEqual({ x: 680, y: 560 });
  });
});

describe("resizeBy", () => {
  const start = { width: 300, height: 200 };
  const min = { width: 220, height: 150 };
  const max = { width: 800, height: 600 };

  it("right edge changes width only and keeps fit-to-content height", () => {
    expect(resizeBy(start, { dx: 50, dy: 99 }, "e", min, max)).toEqual({ width: 350 });
    expect(resizeBy({ ...start, fixedHeight: 250 }, { dx: 50, dy: 0 }, "e", min, max)).toEqual({ width: 350, height: 250 });
  });

  it("bottom edge changes height only", () => {
    expect(resizeBy(start, { dx: 99, dy: 40 }, "s", min, max)).toEqual({ width: 300, height: 240 });
  });

  it("corner changes both", () => {
    expect(resizeBy(start, { dx: 10, dy: 20 }, "se", min, max)).toEqual({ width: 310, height: 220 });
  });

  it("respects min and max", () => {
    expect(resizeBy(start, { dx: -500, dy: -500 }, "se", min, max)).toEqual({ width: 220, height: 150 });
    expect(resizeBy(start, { dx: 5000, dy: 5000 }, "se", min, max)).toEqual({ width: 800, height: 600 });
  });

  it("min wins when the desktop is smaller than the minimum", () => {
    expect(resizeBy(start, { dx: 0, dy: 0 }, "se", min, { width: 100, height: 100 })).toEqual({ width: 220, height: 150 });
  });
});

describe("beside", () => {
  const area = { width: 1000 };

  it("opens to the right of the window", () => {
    expect(beside({ x: 100, y: 40 }, 300, 300, area)).toEqual({ x: 412, y: 40 });
  });

  it("opens to the left when the right side has no room", () => {
    expect(beside({ x: 600, y: 40 }, 300, 300, area)).toEqual({ x: 288, y: 40 });
  });

  it("stays on screen when neither side has room", () => {
    expect(beside({ x: 200, y: 40 }, 700, 300, area)).toEqual({ x: 700, y: 40 });
  });
});
