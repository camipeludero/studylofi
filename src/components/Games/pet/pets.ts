import { useState } from "react";
import { readStorage, useLocalStorage } from "@/hooks/useLocalStorage";
import { isPet, PET_KEY, type Pet } from "./petLogic";

/** All your pets; `active` is the one shown in the window. */
export type Pets = { list: Pet[]; active: string };

export const PETS_KEY = "studylofi.pets";
/** the first pet is free; more cost coins */
export const PET_PRICE = 100;
export const MAX_PETS = 4;

/** Keeps valid pets, gives each an id, and picks a valid active pet. */
export function cleanPets(v: unknown): Pets {
  const raw = (v ?? {}) as Partial<Pets>;
  const list = (Array.isArray(raw.list) ? raw.list : [])
    .filter(isPet)
    .map((p, i) => ({ ...p, id: typeof p.id === "string" && p.id ? p.id : `pet-${i}` }));
  const active = list.some((p) => p.id === raw.active) ? raw.active! : (list[0]?.id ?? "");
  return { list, active };
}

/** First run after this update: move the single saved pet into the list. */
export function initialPets(): Pets {
  const legacy = readStorage<unknown>(PET_KEY, null);
  return cleanPets({ list: isPet(legacy) ? [{ ...legacy, id: "first" }] : [], active: "first" });
}

export function usePets() {
  const [fallback] = useState(initialPets);
  const [raw, setRaw] = useLocalStorage<Pets>(PETS_KEY, fallback);
  const pets = cleanPets(raw);
  const set = (fn: (p: Pets) => Pets) => setRaw((prev) => fn(cleanPets(prev)));
  return {
    pets,
    active: pets.list.find((p) => p.id === pets.active),
    update: (id: string, fn: (p: Pet) => Pet) => set((p) => ({ ...p, list: p.list.map((x) => (x.id === id ? fn(x) : x)) })),
    add: (pet: Pet) => set((p) => ({ list: [...p.list, pet], active: pet.id! })),
    remove: (id: string) => set((p) => ({ ...p, list: p.list.filter((x) => x.id !== id) })),
    select: (id: string) => set((p) => ({ ...p, active: id })),
  };
}
