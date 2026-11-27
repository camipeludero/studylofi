import { useLocalStorage } from "@/hooks/useLocalStorage";
import {
  BLOCKS_DEFAULTS,
  BLOCKS_OPTIONS_KEY,
  cleanBlocks,
  cleanSnake,
  PACES,
  SNAKE_DEFAULTS,
  SNAKE_OPTIONS_KEY,
  SNAKE_SIZES,
  type BlocksOptions,
  type SnakeOptions,
  type SnakeSize,
} from "../Games/gameOptions";
import { DIFFICULTY_KEY, isDifficulty } from "../Games/gameStorage";
import { DIFFICULTIES, type Difficulty } from "../Games/sweeper";
import Select from "../Basic/Select";
import { LEVELS, type Level } from "../Games/sudoku/sudokuLogic";
import { SUDOKU_LEVEL_KEY } from "../Games/sudoku/Sudoku";

const HEADING = "tracking-wider text-primary uppercase";
const CHECK = "accent-[var(--color-primary)]";

/** A labelled dropdown row: "speed  [normal ▾]". */
function Choice<T extends string>({
  title,
  label,
  options,
  value,
  onChange,
  text,
}: {
  title: string;
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  text: (v: T) => string;
}) {
  return (
    <div className="grid grid-cols-[4rem_1fr] items-center gap-2">
      <span aria-hidden="true">{title}</span>
      <Select
        label={label}
        value={value}
        onChange={(v) => onChange(v as T)}
        options={options.map((o) => ({ value: o, label: text(o) }))}
      />
    </div>
  );
}

/** Per-game options; changing size or speed starts a new game. */
export default function GameSettings() {
  const [stored, setStored] = useLocalStorage<Difficulty>(DIFFICULTY_KEY, "small");
  const difficulty: Difficulty = isDifficulty(stored) ? stored : "small";
  const [snakeStored, setSnake] = useLocalStorage<SnakeOptions>(SNAKE_OPTIONS_KEY, SNAKE_DEFAULTS);
  const snake = cleanSnake(snakeStored);
  const [blocksStored, setBlocks] = useLocalStorage<BlocksOptions>(BLOCKS_OPTIONS_KEY, BLOCKS_DEFAULTS);
  const blocks = cleanBlocks(blocksStored);
  const [sudokuStored, setSudokuLevel] = useLocalStorage<Level>(SUDOKU_LEVEL_KEY, "easy");
  const sudokuLevel: Level = LEVELS.includes(sudokuStored) ? sudokuStored : "easy";

  return (
    <div className="flex flex-col gap-3 text-xs">
      <div className="flex flex-col gap-2">
        <p className={HEADING}>bee sweeper board</p>
        <Choice
          title="board"
          label="Board size"
          options={Object.keys(DIFFICULTIES) as Difficulty[]}
          value={difficulty}
          onChange={setStored}
          text={(d) => `${DIFFICULTIES[d].label} · ${DIFFICULTIES[d].bees} bees`}
        />
      </div>

      <div className="flex flex-col gap-2">
        <p className={HEADING}>snake</p>
        <Choice
          title="board"
          label="Snake board size"
          options={Object.keys(SNAKE_SIZES) as SnakeSize[]}
          value={snake.size}
          onChange={(size) => setSnake({ ...snake, size })}
          text={(s) => `${s} · ${SNAKE_SIZES[s]}×${SNAKE_SIZES[s]}`}
        />
        <Choice
          title="speed"
          label="Snake speed"
          options={PACES}
          value={snake.pace}
          onChange={(pace) => setSnake({ ...snake, pace })}
          text={(p) => p}
        />
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className={CHECK}
            checked={snake.wrap}
            onChange={(e) => setSnake({ ...snake, wrap: e.target.checked })}
          />
          walls wrap around
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <p className={HEADING}>block drop</p>
        <Choice
          title="speed"
          label="Block Drop speed"
          options={PACES}
          value={blocks.pace}
          onChange={(pace) => setBlocks({ ...blocks, pace })}
          text={(p) => p}
        />
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            className={CHECK}
            checked={blocks.ghost}
            onChange={(e) => setBlocks({ ...blocks, ghost: e.target.checked })}
          />
          show where pieces land
        </label>
      </div>

      <div className="flex flex-col gap-2">
        <p className={HEADING}>sudoku</p>
        <Choice
          title="level"
          label="Sudoku level"
          options={LEVELS}
          value={sudokuLevel}
          onChange={setSudokuLevel}
          text={(l) => l}
        />
      </div>
    </div>
  );
}
