/**
 * studylofi's pixel pets: side views facing right, drawn as rows of palette keys ("." = transparent).
 * The art itself is generated into petArt.ts by scripts/pets/build.py.
 * "e" = eye, "h" = eye shine, "v" = eye white: closed eyes are drawn from these (see PetSprite).
 */
export type Sprite = { palette: Record<string, string>; rows: string[] };
export type Palette = Record<string, string>;

export const POSES = ["idle", "walk", "sit", "sleep", "eat", "happy"] as const;
export type Pose = (typeof POSES)[number];

/** One pet's art: every pose (walk has two frames), and optional coat colors. */
export type PetArt = {
  palette: Palette;
  coats?: Record<string, Palette>;
  poses: { idle: string[]; walk: string[][]; sit: string[]; sleep: string[]; eat: string[]; happy: string[] };
};

export const SPECIES = ["frog", "bunny", "dog", "cat", "capybara"] as const;
export type Species = (typeof SPECIES)[number];

export const DEFAULT_NAMES: Record<Species, string> = { frog: "pickle", bunny: "mochi", dog: "bean", cat: "pumpkin", capybara: "churro" };

/** Little thought-bubble icons (7 wide). */
export const BUBBLES = {
  heart: { palette: { p: "#ef7f9a" }, rows: [".pp.pp.", "ppppppp", "ppppppp", ".ppppp.", "..ppp..", "...p..."] },
  apple: { palette: { r: "#e2504f", s: "#6e4a3a", g: "#6fa86a" }, rows: ["...sg..", ".rrsrr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..r.r.."] },
  ball: { palette: { y: "#f2c66d", r: "#e57f6e" }, rows: ["..yyy..", ".yyyyy.", "rrrrrrr", "yyyyyyy", ".yyyyy.", "..yyy.."] },
  moon: { palette: { m: "#f6e7a4" }, rows: ["..mmm..", ".mm....", "mm.....", "mm.....", ".mm....", "..mmm.."] },
  cloud: { palette: { c: "#b8c4d0", d: "#6fb7c9" }, rows: ["..cc...", ".cccc..", "ccccccc", "ccccccc", "..d.d..", ".d.d..."] },
} satisfies Record<string, Sprite>;
export type BubbleKind = keyof typeof BUBBLES;
