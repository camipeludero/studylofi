import { BUBBLES, type Sprite } from "./sprites";

const PLANT: Sprite = {
  palette: { 1: "#6fa86a", 2: "#3f7a4f", 3: "#c8754d", 4: "#9c5537", 5: "#2f3a28" },
  rows: [
    ".......11.......",
    "......1221......",
    "..11..1221..11..",
    ".1221..11..1221.",
    ".12211.22.11221.",
    "..1121.22.1211..",
    "....12122212....",
    ".....2222222....",
    "......22222.....",
    ".......22.......",
    "...5555555555...",
    "...5333333335...",
    "....53333335....",
    "....53344335....",
    ".....533345.....",
    "......5555......",
  ],
};

const HOUSE: Sprite = {
  palette: { o: "#4a2e1f", r: "#c8754d", d: "#9c5537", w: "#f4ead8", y: "#f6e7a4", k: "#8d5a44" },
  rows: [
    ".......oo.......",
    "......orro......",
    ".....orrrro.....",
    "....orrrrrro....",
    "...orrrrrrrro...",
    "..orrrrrrrrrro..",
    ".orrrrrrrrrrrro.",
    "oddddddddddddddo",
    ".owwwwwwwwwwwwo.",
    ".owyywwwokkowwo.",
    ".owyywwwokkowwo.",
    ".owwwwwwokkowwo.",
    ".owwwwwwokkowwo.",
    ".oooooooooooooo.",
  ],
};

const BOWL: Sprite = {
  palette: { o: "#3b2f2f", b: "#6c8ebf", f: "#c8754d" },
  rows: ["..ffffff..", "obbbbbbbbo", ".obbbbbbo.", "..oooooo.."],
};

const CUSHION: Sprite = {
  palette: { o: "#7a3b4f", c: "#ef7f9a", l: "#f7b3c4" },
  rows: [".oooooooooooo.", "occllllllllcco", "occcccccccccco", ".oooooooooooo."],
};

const RUG: Sprite = {
  palette: { o: "#5a3b4f", r: "#c86a7a", y: "#f2c66d" },
  rows: [".oooooooooooooooooo.", "orryrryrryrryrryrro", ".oooooooooooooooooo."],
};

const LAMP: Sprite = {
  palette: { o: "#3b2f2f", s: "#f6e7a4", d: "#d9b85c", p: "#8d5a44" },
  rows: [
    "..oooo..",
    ".osssso.",
    "osssssso",
    "oddddddo",
    ".oooooo.",
    "...op...",
    "...op...",
    "...op...",
    "...op...",
    "...op...",
    "..oooo..",
    ".oppppo.",
  ],
};

export type ItemId = "bowl" | "ball" | "cushion" | "plant" | "house" | "rug" | "lamp";
export type Item = {
  label: string;
  price: number;
  sprite: Sprite;
  /** where it sits on the floor, as a fraction of the desktop width (the ball moves) */
  spot: number;
  blurb: string;
  /** screen px per sprite pixel on the desktop */
  cell: number;
};

export const ITEMS: Record<ItemId, Item> = {
  bowl: { label: "food bowl", price: 10, sprite: BOWL, spot: 0.32, blurb: "your pet eats here", cell: 5 },
  ball: { label: "ball", price: 15, sprite: BUBBLES.ball, spot: 0.5, blurb: "something to chase", cell: 4 },
  cushion: { label: "cushion", price: 20, sprite: CUSHION, spot: 0.62, blurb: "a comfy spot to sit", cell: 5 },
  plant: { label: "plant", price: 25, sprite: PLANT, spot: 0.9, blurb: "a bit of green", cell: 5 },
  house: { label: "little house", price: 50, sprite: HOUSE, spot: 0.12, blurb: "sleeps inside at night", cell: 8 },
  rug: { label: "rug", price: 30, sprite: RUG, spot: 0.44, blurb: "cozy under your pets' paws", cell: 5 },
  lamp: { label: "lamp", price: 35, sprite: LAMP, spot: 0.76, blurb: "click to turn it on and off", cell: 5 },
};
export const ITEM_IDS = Object.keys(ITEMS) as ItemId[];

/** Where you dragged things on the floor: left edge as a fraction of the desktop width. */
export const PLACES_KEY = "studylofi.pet.places";
export type Places = Partial<Record<ItemId, number>>;

export function cleanPlaces(raw: unknown): Places {
  if (!raw || typeof raw !== "object") return {};
  return Object.fromEntries(
    Object.entries(raw).filter(([id, v]) => id in ITEMS && typeof v === "number" && v >= 0 && v <= 1),
  ) as Places;
}
