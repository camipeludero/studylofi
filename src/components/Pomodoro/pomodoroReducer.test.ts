import { describe, expect, it } from "vitest";
import {
  getTimeLeft,
  restoreLengths,
  initialState,
  MAX_LENGTH,
  pomodoroReducer as reduce,
  type PomodoroAction,
  type PomodoroState,
} from "./pomodoroReducer";

const run = (...actions: PomodoroAction[]) => actions.reduce<PomodoroState>(reduce, initialState);
const MIN = 60_000;

describe("pomodoroReducer", () => {
  it("starts at 25:00 session", () => {
    expect(initialState.phase).toBe("session");
    expect(getTimeLeft(initialState)).toBe(1500);
  });

  it("counts down from wall clock time, not tick count", () => {
    const s = run({ type: "start", now: 0 }, { type: "tick", now: 10 * MIN + 500 });
    expect(getTimeLeft(s)).toBe(15 * 60);
  });

  it("pause keeps remaining time and resume continues from it", () => {
    let s = run({ type: "start", now: 0 }, { type: "pause", now: 5 * MIN });
    expect(s.endAt).toBeNull();
    expect(getTimeLeft(s)).toBe(20 * 60);
    s = reduce(s, { type: "start", now: 100 * MIN });
    s = reduce(s, { type: "tick", now: 101 * MIN });
    expect(getTimeLeft(s)).toBe(19 * 60);
  });

  it("switches session -> break -> session and counts completions", () => {
    let s = run({ type: "start", now: 0 }, { type: "tick", now: 25 * MIN });
    expect(s.phase).toBe("break");
    expect(getTimeLeft(s)).toBe(5 * 60);
    expect(s.completed).toBe(1);
    s = reduce(s, { type: "tick", now: 30 * MIN });
    expect(s.phase).toBe("session");
    expect(s.completed).toBe(2);
  });

  it("never goes negative", () => {
    const s = run({ type: "start", now: 0 }, { type: "tick", now: 24 * MIN + 59_999 });
    expect(getTimeLeft(s)).toBe(1);
  });

  it("clamps lengths to at least 1 minute", () => {
    let s = initialState;
    for (let i = 0; i < 10; i++) s = reduce(s, { type: "adjust", phase: "break", delta: -1 });
    expect(s.lengths.break).toBe(1);
  });

  it("clamps lengths to the max", () => {
    const s = reduce(initialState, { type: "adjust", phase: "session", delta: 500 });
    expect(s.lengths.session).toBe(MAX_LENGTH);
  });

  it("adjusting the current paused phase updates the clock", () => {
    const s = reduce(initialState, { type: "adjust", phase: "session", delta: 5 });
    expect(getTimeLeft(s)).toBe(30 * 60);
  });

  it("adjusting session during a break does not touch the break clock", () => {
    let s = run({ type: "start", now: 0 }, { type: "tick", now: 25 * MIN }, { type: "pause", now: 26 * MIN });
    s = reduce(s, { type: "adjust", phase: "session", delta: 1 });
    expect(s.phase).toBe("break");
    expect(getTimeLeft(s)).toBe(4 * 60);
  });

  it("adjusting while running does not reset the running clock", () => {
    let s = run({ type: "start", now: 0 }, { type: "tick", now: MIN });
    s = reduce(s, { type: "adjust", phase: "session", delta: 1 });
    expect(getTimeLeft(s)).toBe(24 * 60);
    expect(s.lengths.session).toBe(26);
  });

  it("reset stops and restarts at a fresh session, keeping chosen lengths", () => {
    const s = run(
      { type: "adjust", phase: "session", delta: 3 },
      { type: "start", now: 0 },
      { type: "tick", now: 28 * MIN },
      { type: "reset" },
    );
    expect(s.phase).toBe("session");
    expect(s.endAt).toBeNull();
    expect(s.lengths.session).toBe(28);
    expect(getTimeLeft(s)).toBe(28 * 60);
  });

  it("lengths synced from another device update a fresh clock", () => {
    const s = run({ type: "setLengths", lengths: { session: 50, break: 10 } });
    expect(s.lengths).toEqual({ session: 50, break: 10 });
    expect(getTimeLeft(s)).toBe(50 * 60);
  });

  it("synced lengths never interrupt a running or half-used clock", () => {
    const running = run({ type: "start", now: 0 }, { type: "setLengths", lengths: { session: 50, break: 10 } });
    expect(running.endAt).toBe(25 * MIN);
    const paused = run(
      { type: "start", now: 0 },
      { type: "pause", now: 5 * MIN },
      { type: "setLengths", lengths: { session: 50, break: 10 } },
    );
    expect(getTimeLeft(paused)).toBe(20 * 60);
    expect(paused.lengths.session).toBe(50);
  });
});

describe("restoreLengths", () => {
  it("keeps valid saved lengths", () => {
    expect(restoreLengths({ session: 50, break: 10 })).toEqual({ session: 50, break: 10 });
  });

  it("falls back per phase on bad data", () => {
    expect(restoreLengths({ session: 0, break: "x" })).toEqual({ session: 25, break: 5 });
    expect(restoreLengths({ session: 30.5, break: 999 })).toEqual({ session: 25, break: 5 });
    expect(restoreLengths(null)).toEqual({ session: 25, break: 5 });
  });
});
