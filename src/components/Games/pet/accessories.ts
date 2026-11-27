import { PET_ART } from "./petArt";
import type { Pet } from "./petLogic";
import type { Palette, Pose, Species, Sprite } from "./sprites";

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

/** How far left of the eye (its rightmost pixel) the middle of the head is, per pet. */
const HEAD_FROM_EYE: Record<Species, number> = { frog: 1, cat: 3, dog: 1, bunny: 1, capybara: 0 };

/** Room added above every dressed frame (the tallest accessory), so all frames stay the same size. */
const ROOM = 5;

export const isAccessory = (v: unknown): v is AccessoryId => ACCESSORY_IDS.includes(v as AccessoryId);

/**
 * Where the accessory goes in one frame: centered over the head, which is found from the eye
 * (so it follows the head in every pose), sitting on the first pixel of the head in that column.
 */
export function headTop(rows: string[], species: Species): { x: number; y: number } | null {
  let ex = -1;
  rows.forEach((r) => {
    for (let x = r.length - 1; x >= 0; x--) if ((r[x] === "e" || r[x] === "h") && x > ex) ex = x;
  });
  if (ex < 0) return null;
  const x = ex - HEAD_FROM_EYE[species];
  const y = rows.findIndex((r) => r[x] !== undefined && r[x] !== ".");
  return y < 0 ? null : { x, y };
}

/** One frame with the accessory drawn on the head (and ROOM rows added on top). */
export function dress(rows: string[], species: Species, wear: AccessoryId | undefined): string[] {
  if (!wear) return rows;
  const acc = ACCESSORIES[wear];
  const width = rows[0]!.length;
  const grid = [...Array.from({ length: ROOM }, () => ".".repeat(width)), ...rows].map((r) => [...r]);
  const head = headTop(rows, species);
  if (!head) return grid.map((r) => r.join(""));
  const left = head.x - Math.floor(acc.rows[0]!.length / 2);
  const top = head.y + ROOM - acc.rows.length;
  acc.rows.forEach((row, dy) =>
    [...row].forEach((ch, dx) => {
      const line = grid[top + dy];
      if (ch !== "." && line && left + dx >= 0 && left + dx < width) line[left + dx] = ch;
    }),
  );
  return grid.map((r) => r.join(""));
}

/** The palette for a pet's coat (falls back to the pet's default colors). */
export function coatPalette(pet: Pet): Palette {
  const art = PET_ART[pet.species];
  const palette = (pet.coat && art.coats?.[pet.coat]) || art.palette;
  const wear = isAccessory(pet.wear) ? ACCESSORIES[pet.wear].palette : {};
  return { ...palette, ...wear };
}

/** The frames to draw for a pet in a pose (two for walking), in its coat and wearing its accessory. */
export function petFrames(pet: Pet, pose: Pose): Sprite[] {
  const art = PET_ART[pet.species];
  const palette = coatPalette(pet);
  const wear = isAccessory(pet.wear) ? pet.wear : undefined;
  const frames = pose === "walk" ? art.poses.walk : [art.poses[pose]];
  return frames.map((rows) => ({ palette, rows: dress(rows, pet.species, wear) }));
}
