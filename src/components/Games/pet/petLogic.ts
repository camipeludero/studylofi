import type { AccessoryId } from "./accessories";
import { SPECIES, type Species } from "./sprites";

/** 0–100 each. Needs drift with real time, also while the app is closed. */
export type Stats = { full: number; happy: number; energy: number };
/** `xp` grows with care (older saves have none); `id` tells pets apart */
export type Pet = {
  id?: string;
  species: Species;
  name: string;
  born: number;
  at: number;
  stats: Stats;
  asleep: boolean;
  xp?: number;
  fedAt?: number;
  /** accessory worn (from the wallet's wardrobe) */
  wear?: AccessoryId;
  /** coat color name (cats and dogs; see petArt.ts) */
  coat?: string;
};
export type Mood = "sleeping" | "hungry" | "sleepy" | "sad" | "happy" | "ok";

export const PET_KEY = "studylofi.pet";

export type Stage = "baby" | "kid" | "grown";
/** xp needed to reach each stage */
export const STAGES: { stage: Stage; xp: number; scale: number }[] = [
  { stage: "baby", xp: 0, scale: 0.6 },
  { stage: "kid", xp: 40, scale: 0.8 },
  { stage: "grown", xp: 120, scale: 1 },
];
export function stageOf(pet: Pet) {
  const xp = pet.xp ?? 0;
  const i = STAGES.findLastIndex((s) => xp >= s.xp);
  const next = STAGES[i + 1];
  return { ...STAGES[i]!, next: next ? next.xp - xp : null };
}
const HOUR = 3_600_000;
/** change per hour */
const AWAKE: Stats = { full: -8, happy: -6, energy: -5 };
const ASLEEP: Stats = { full: -3, happy: -1, energy: 25 };
/** a long time away counts as at most this much, so a pet left for a week isn't wrecked */
const MAX_HOURS = 24;

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n * 10) / 10));

export function adopt(species: Species, name: string, now: number, coat?: string): Pet {
  return {
    id: `pet-${now}`,
    species,
    name: name.trim().slice(0, 16) || species,
    born: now,
    at: now,
    stats: { full: 80, happy: 80, energy: 80 },
    asleep: false,
    ...(coat && { coat }),
  };
}

/** Catch the pet up to `now`; sleeping pets wake up once rested. */
export function catchUp(pet: Pet, now: number): Pet {
  const hours = Math.min(MAX_HOURS, Math.max(0, (now - pet.at) / HOUR));
  if (hours === 0) return pet;
  const rate = pet.asleep ? ASLEEP : AWAKE;
  const stats = {
    full: clamp(pet.stats.full + rate.full * hours),
    happy: clamp(pet.stats.happy + rate.happy * hours),
    energy: clamp(pet.stats.energy + rate.energy * hours),
  };
  return { ...pet, at: Math.max(pet.at, now), stats, asleep: pet.asleep && stats.energy < 100 };
}

export function moodOf(pet: Pet): Mood {
  const { full, happy, energy } = pet.stats;
  if (pet.asleep) return "sleeping";
  if (full < 30) return "hungry";
  if (energy < 25) return "sleepy";
  if (happy < 35) return "sad";
  if (full + happy + energy > 210) return "happy";
  return "ok";
}

export type Result = { pet: Pet; say: string; bubble?: "heart" | "apple" | "ball" | "moon" };
const bump = (pet: Pet, change: Partial<Stats>, xp = 0): Pet => ({
  ...pet,
  xp: (pet.xp ?? 0) + xp,
  stats: {
    full: clamp(pet.stats.full + (change.full ?? 0)),
    happy: clamp(pet.stats.happy + (change.happy ?? 0)),
    energy: clamp(pet.stats.energy + (change.energy ?? 0)),
  },
});

export function feed(pet: Pet): Result {
  if (pet.asleep) return { pet, say: `${pet.name} is asleep` };
  if (pet.stats.full >= 95) return { pet, say: `${pet.name} is full` };
  return { pet: { ...bump(pet, { full: 25, happy: 3 }, 4), fedAt: pet.at }, say: "yum!", bubble: "apple" };
}

export function play(pet: Pet): Result {
  if (pet.asleep) return { pet, say: `${pet.name} is asleep` };
  if (pet.stats.energy < 15) return { pet, say: `${pet.name} is too tired to play` };
  return { pet: bump(pet, { happy: 18, energy: -10, full: -4 }, 6), say: "wheee!", bubble: "ball" };
}

export function cuddle(pet: Pet): Result {
  if (pet.asleep) return { pet, say: "shh… sweet dreams" };
  return { pet: bump(pet, { happy: 6 }, pet.stats.happy < 100 ? 1 : 0), say: "♥", bubble: "heart" };
}

/** a lie-down on the cushion */
export function rest(pet: Pet): Result {
  if (pet.asleep) return { pet, say: "" };
  return { pet: bump(pet, { energy: 10, happy: 2 }, 1), say: `${pet.name} had a nice rest` };
}

export function toggleSleep(pet: Pet): Result {
  if (pet.asleep) return { pet: { ...pet, asleep: false }, say: `good morning, ${pet.name}!` };
  return { pet: { ...pet, asleep: true }, say: "good night…", bubble: "moon" };
}

/** Reject broken or old saved data. */
export function isPet(v: unknown): v is Pet {
  const p = v as Pet | null;
  return (
    !!p &&
    SPECIES.includes(p.species) &&
    typeof p.name === "string" &&
    typeof p.born === "number" &&
    typeof p.at === "number" &&
    typeof p.asleep === "boolean" &&
    ["full", "happy", "energy"].every((k) => typeof p.stats?.[k as keyof Stats] === "number")
  );
}

export const daysOld = (pet: Pet, now: number) => Math.max(0, Math.floor((now - pet.born) / (24 * HOUR)));
