import { DIFFICULTY_KEY, isDifficulty } from "../Games/gameStorage";
import { DIFFICULTIES, type Difficulty } from "../Games/sweeper";
import { useLocalStorage } from "@/hooks/useLocalStorage";

/** Bee Sweeper board size (changing it starts a new game). */
export default function GameSettings() {
  const [stored, setStored] = useLocalStorage<Difficulty>(DIFFICULTY_KEY, "small");
  const difficulty: Difficulty = isDifficulty(stored) ? stored : "small";
  return (
    <div className="flex flex-col gap-2 text-xs">
      <p className="tracking-wider text-primary uppercase">bee sweeper board</p>
      <div className="flex gap-4" role="radiogroup" aria-label="Board size">
        {(Object.keys(DIFFICULTIES) as Difficulty[]).map((d) => (
          <label key={d} className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="board-size"
              className="accent-[var(--color-primary)]"
              checked={difficulty === d}
              onChange={() => setStored(d)}
            />
            {DIFFICULTIES[d].label} · {DIFFICULTIES[d].bees} bees
          </label>
        ))}
      </div>
    </div>
  );
}
