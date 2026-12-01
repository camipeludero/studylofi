/** Snake + Block Drop options (each game's ⚙ settings). Changing them starts a new game. */
export type Pace = "relaxed" | "normal" | "fast";
export const PACES: Pace[] = ["relaxed", "normal", "fast"];
/** multiplier on tick length: bigger = slower */
export const PACE_FACTOR: Record<Pace, number> = { relaxed: 1.5, normal: 1, fast: 0.65 };

export type SnakeSize = "small" | "medium" | "large";
export const SNAKE_SIZES: Record<SnakeSize, number> = { small: 12, medium: 16, large: 20 };

export type SnakeOptions = { size: SnakeSize; pace: Pace; wrap: boolean };
export type BlocksOptions = { pace: Pace; ghost: boolean };

export const SNAKE_OPTIONS_KEY = "studylofi.snake.options";
export const BLOCKS_OPTIONS_KEY = "studylofi.blocks.options";
export const SNAKE_DEFAULTS: SnakeOptions = { size: "medium", pace: "normal", wrap: false };
export const BLOCKS_DEFAULTS: BlocksOptions = { pace: "normal", ghost: true };

const isPace = (v: unknown): v is Pace => PACES.includes(v as Pace);

/** Fills in anything missing or invalid (old or hand-edited storage). */
export function cleanSnake(v: Partial<SnakeOptions> | null | undefined): SnakeOptions {
  return {
    size: v?.size && v.size in SNAKE_SIZES ? v.size : SNAKE_DEFAULTS.size,
    pace: isPace(v?.pace) ? v.pace : SNAKE_DEFAULTS.pace,
    wrap: typeof v?.wrap === "boolean" ? v.wrap : SNAKE_DEFAULTS.wrap,
  };
}

export function cleanBlocks(v: Partial<BlocksOptions> | null | undefined): BlocksOptions {
  return {
    pace: isPace(v?.pace) ? v.pace : BLOCKS_DEFAULTS.pace,
    ghost: typeof v?.ghost === "boolean" ? v.ghost : BLOCKS_DEFAULTS.ghost,
  };
}
