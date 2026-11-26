import { describe, expect, it } from "vitest";
import {
  clampPosition,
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
    expect(s.windows.todo).toEqual({ open: false, minimized: false, maximized: false, position: { x: 5, y: 6 } });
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
    const s = run(initial, { type: "move", id: "music", position: { x: 10, y: 20 } }, { type: "open", id: "about" });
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
          music: { open: false, minimized: false, maximized: false, position: { x: "a", y: 1 } },
          bogus: { open: true, minimized: false, maximized: false },
          todo: { open: "yes" },
        },
        order: ["bogus", "music", "pomodoro", "pomodoro"],
      },
      initial,
    );
    expect(s.windows.music.open).toBe(false);
    expect(s.windows.music.position).toBeNull();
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
