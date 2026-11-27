import { DIFFICULTIES, type Difficulty } from "./sweeper";

export const DIFFICULTY_KEY = "studylofi.games.difficulty";
export const BEST_KEY = "studylofi.games.best";
export const isDifficulty = (v: unknown): v is Difficulty => typeof v === "string" && v in DIFFICULTIES;
