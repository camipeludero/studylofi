import type { Pet } from "./petLogic";
import { PET_SPRITES, type PetSprite, type Species } from "./sprites";

/** Things pets can wear. Palette keys are uppercase so they never clash with a pet's own colors. */
export const ACCESSORY_IDS = ["party", "beanie", "flower", "crown", "bow"] as const;
export type AccessoryId = (typeof ACCESSORY_IDS)[number];

type Accessory = { label: string; price: number; palette: Record<string, string>; rows: string[] };

export const ACCESSORIES: Record<AccessoryId, Accessory> = {
  party: {
    label: "party hat",
    price: 20,
    palette: { O: "#3b2f4a", P: "#ef7f9a", Y: "#f6e7a4" },
    rows: ["..Y..", "..O..", ".OPO.", ".OYO.", "OPPPO"],
  },
  beanie: {
    label: "beanie",
    price: 25,
    palette: { O: "#2e3a4f", B: "#6c8ebf", W: "#f4ead8" },
    rows: ["...W...", ".OOOOO.", "OBBBBBO", "OWWWWWO"],
  },
  flower: {
    label: "flower",
    price: 15,
    palette: { P: "#f2a7b0", Y: "#f2c66d" },
    rows: [".P.", "PYP", ".P."],
  },
  crown: {
    label: "crown",
    price: 40,
    palette: { O: "#7a5a1f", Y: "#f2c66d", R: "#e2504f" },
    rows: ["O.O.O", "OYOYO", "YRYRY", "OOOOO"],
  },
  bow: {
    label: "bow",
    price: 15,
    palette: { O: "#7a3b4f", R: "#e57f9a" },
    rows: ["OO.OO", "ORORO", "OO.OO"],
  },
};

/** Where the top of each pet's head is, per walk frame: the accessory sits centered on x, its bottom row on y. */
const HEAD: Record<Species, { x: number; y: number }[]> = {
  frog: [
    { x: 15, y: 2 },
    { x: 15, y: 1 },
  ],
  bunny: [
    { x: 14, y: 1 },
    { x: 14, y: 0 },
  ],
  dog: [
    { x: 18, y: 4 },
    { x: 18, y: 4 },
  ],
  cat: [
    { x: 16, y: 4 },
    { x: 16, y: 4 },
  ],
  capybara: [
    { x: 17, y: 4 },
    { x: 17, y: 3 },
  ],
};

/** Room added above every dressed sprite (the tallest accessory), so all frames stay the same size. */
const ROOM = 5;

export const isAccessory = (v: unknown): v is AccessoryId => ACCESSORY_IDS.includes(v as AccessoryId);

/** The pet's sprite with the accessory drawn on its head. */
export function dress(sprite: PetSprite, species: Species, wear: AccessoryId | undefined): PetSprite {
  if (!wear) return sprite;
  const acc = ACCESSORIES[wear];
  const draw = (rows: string[], f: number) => {
    const width = rows[0]!.length;
    const grid = [...Array.from({ length: ROOM }, () => ".".repeat(width)), ...rows].map((r) => [...r]);
    const head = HEAD[species][f] ?? HEAD[species][0]!;
    const left = head.x - Math.floor(acc.rows[0]!.length / 2);
    const top = head.y + ROOM - acc.rows.length;
    acc.rows.forEach((row, dy) =>
      [...row].forEach((ch, dx) => {
        const line = grid[top + dy];
        if (ch !== "." && line && left + dx >= 0 && left + dx < width) line[left + dx] = ch;
      }),
    );
    return grid.map((r) => r.join(""));
  };
  return { palette: { ...sprite.palette, ...acc.palette }, frames: [draw(sprite.frames[0], 0), draw(sprite.frames[1], 1)] };
}

/** What to draw for a pet: its species sprite, dressed. */
export const petSprite = (pet: Pet) => dress(PET_SPRITES[pet.species], pet.species, isAccessory(pet.wear) ? pet.wear : undefined);
