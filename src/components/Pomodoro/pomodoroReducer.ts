export type Phase = "session" | "break";

export const MIN_LENGTH = 1;
export const MAX_LENGTH = 120;
export const DEFAULT_LENGTHS: Record<Phase, number> = { session: 25, break: 5 };

export type PomodoroState = {
  phase: Phase;
  /** Phase lengths in minutes. */
  lengths: Record<Phase, number>;
  /** Epoch ms when the running phase ends; null when paused. */
  endAt: number | null;
  /** Seconds left while paused. */
  remaining: number;
  /** Last tick timestamp, used to derive time left while running. */
  now: number;
  /** Increments on every automatic phase change (drives the bell). */
  completed: number;
};

export type PomodoroAction =
  | { type: "start"; now: number }
  | { type: "pause"; now: number }
  | { type: "tick"; now: number }
  | { type: "adjust"; phase: Phase; delta: number }
  | { type: "reset" }
  /** lengths changed elsewhere (another device, via sync) */
  | { type: "setLengths"; lengths: Record<Phase, number> };

export function createInitialState(lengths: Record<Phase, number> = DEFAULT_LENGTHS): PomodoroState {
  return { phase: "session", lengths, endAt: null, remaining: lengths.session * 60, now: 0, completed: 0 };
}

export const initialState: PomodoroState = createInitialState();

/** Validates persisted lengths (minutes), falling back per phase. */
export function restoreLengths(raw: unknown): Record<Phase, number> {
  const data = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<Record<Phase, unknown>>;
  const valid = (v: unknown, fallback: number) =>
    typeof v === "number" && Number.isInteger(v) && v >= MIN_LENGTH && v <= MAX_LENGTH ? v : fallback;
  return { session: valid(data.session, DEFAULT_LENGTHS.session), break: valid(data.break, DEFAULT_LENGTHS.break) };
}

const secondsUntil = (endAt: number, now: number) => Math.max(0, Math.ceil((endAt - now) / 1000));
const clamp = (n: number) => Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, n));

export function getTimeLeft(state: PomodoroState) {
  return state.endAt === null ? state.remaining : secondsUntil(state.endAt, state.now);
}

export function pomodoroReducer(state: PomodoroState, action: PomodoroAction): PomodoroState {
  switch (action.type) {
    case "start":
      if (state.endAt !== null) return state;
      return { ...state, endAt: action.now + state.remaining * 1000, now: action.now };

    case "pause":
      if (state.endAt === null) return state;
      return { ...state, endAt: null, remaining: secondsUntil(state.endAt, action.now), now: action.now };

    case "tick": {
      if (state.endAt === null) return state;
      if (action.now < state.endAt) return { ...state, now: action.now };
      const phase: Phase = state.phase === "session" ? "break" : "session";
      const seconds = state.lengths[phase] * 60;
      return {
        ...state,
        phase,
        endAt: action.now + seconds * 1000,
        remaining: seconds,
        now: action.now,
        completed: state.completed + 1,
      };
    }

    case "adjust": {
      const length = clamp(state.lengths[action.phase] + action.delta);
      const lengths = { ...state.lengths, [action.phase]: length };
      // only reset the clock for the current, paused phase
      const resetsClock = action.phase === state.phase && state.endAt === null;
      return { ...state, lengths, remaining: resetsClock ? length * 60 : state.remaining };
    }

    case "setLengths": {
      const { lengths } = action;
      if (lengths.session === state.lengths.session && lengths.break === state.lengths.break) return state;
      const resetsClock = state.endAt === null && state.remaining === state.lengths[state.phase] * 60;
      return { ...state, lengths, remaining: resetsClock ? lengths[state.phase] * 60 : state.remaining };
    }

    case "reset":
      // keeps your chosen lengths; restarts the cycle at a fresh session
      return { ...createInitialState(state.lengths), completed: state.completed };
  }
}
