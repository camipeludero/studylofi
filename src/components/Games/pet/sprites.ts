/**
 * Original pixel pets drawn for studylofi (20 wide). Rows of palette keys; "." = transparent.
 * "e" = eye, "h" = eye shine: closed eyes are drawn from these (see PetSprite).
 */
export type Sprite = { palette: Record<string, string>; rows: string[] };

export const SPECIES = ["frog", "bunny", "dog", "cat"] as const;
export type Species = (typeof SPECIES)[number];

export const DEFAULT_NAMES: Record<Species, string> = { frog: "pickle", bunny: "mochi", dog: "bean", cat: "pumpkin" };

export const PET_SPRITES: Record<Species, Sprite> = {
  frog: {
    palette: { o: "#2f3a2c", g: "#8fd16a", d: "#5fae4f", b: "#d4e67e", e: "#2f3a2c", h: "#ffffff", p: "#f2a48a", m: "#3f6e35" },
    rows: [
      "...oooo......oooo...",
      "..oggggo....oggggo..",
      ".oghegggooooggghego.",
      ".ogeeggggggggggeego.",
      ".oppgggggmmgggggppo.",
      "oggggggggggggggggggo",
      "oggggbbbbbbbbbbggggo",
      "oggdbbbbbbbbbbbbdggo",
      "oggdbbbbbbbbbbbbdggo",
      "oggdbbbbbbbbbbbbdggo",
      "ogggdbbbbbbbbbbdgggo",
      "oggggggggggggggggggo",
      ".oddddoggggggoddddo.",
      "..oooo.oooooo.oooo..",
    ],
  },
  bunny: {
    palette: { o: "#4a2e1f", b: "#c8875a", d: "#9a5c39", l: "#ecc193", e: "#2a1a12", h: "#ffffff", p: "#e88a8a" },
    rows: [
      "......oooooooo......",
      "....oobbbbbbbboo....",
      "...obbbbbbbbbbbbo...",
      "..oddbbbbbbbbbbddo..",
      "..oddobhebbheboddo..",
      "..oddobeebbeeboddo..",
      "..oddobllppllboddo..",
      "..oddoobllllbooddo..",
      "..oddoobbbbbbooddo..",
      "..odddobbbbbbodddo..",
      "...ooobbllllbbooo...",
      "....obbllllllbbo....",
      "...obbbllllllbbbo...",
      "...obbdbbbbbbdbbo...",
      "...ollllo..ollllo...",
      "...oooooo..oooooo...",
    ],
  },
  dog: {
    palette: { o: "#1f1a1a", k: "#3a3640", g: "#5d5866", t: "#c27a45", w: "#fff3e0", e: "#120e0e", h: "#ffffff", n: "#120e0e", c: "#ef7f9a" },
    rows: [
      ".....oooooooooo.....",
      "....okkkkkkkkkko....",
      "...okkgkkkkkkgkko...",
      "..okkktkkkkkktkkko..",
      ".okkkhekkkkkhekkkko.",
      ".okkkeekkkkkeekkkko.",
      "okkkkktttnntttkkkkko",
      "okkkkkottttttokkkkko",
      ".okkkooccccccookkko.",
      "..ooo.okkwwkko.ooo..",
      "......okkwwwwkko....",
      ".....okktwwwwtkko...",
      ".....okkttttttkko...",
      ".....otttokkottto...",
      ".....ooooo..ooooo...",
    ],
  },
  cat: {
    palette: { o: "#4a3328", c: "#f0a35e", d: "#cf7a3a", w: "#fff3e0", e: "#2a1a12", h: "#ffffff", p: "#ef7f9a" },
    rows: [
      "..o.........o.......",
      ".opo.......opo......",
      ".oppoooooooppo......",
      ".occcdcdcdccco......",
      ".ochecccchecco......",
      ".oceecccceecco......",
      ".opcccwpwcccpo...oo.",
      ".occcwwwwwccco..ocdo",
      ".occccccccccco..ocdo",
      "occccccccccccco.ocdo",
      "ocddcccwwwcccddcccdo",
      "ocdccccwwwccccdccoo.",
      "occccccwwwcccccco...",
      "occwwoccccccowwcco..",
      ".oooo.oooooo.oooo...",
    ],
  },
};

/** Little thought-bubble icons (7 wide). */
export const BUBBLES = {
  heart: { palette: { p: "#ef7f9a" }, rows: [".pp.pp.", "ppppppp", "ppppppp", ".ppppp.", "..ppp..", "...p..."] },
  apple: { palette: { r: "#e2504f", s: "#6e4a3a", g: "#6fa86a" }, rows: ["...sg..", ".rrsrr.", "rrrrrrr", "rrrrrrr", ".rrrrr.", "..r.r.."] },
  ball: { palette: { y: "#f2c66d", r: "#e57f6e" }, rows: ["..yyy..", ".yyyyy.", "rrrrrrr", "yyyyyyy", ".yyyyy.", "..yyy.."] },
  moon: { palette: { m: "#f6e7a4" }, rows: ["..mmm..", ".mm....", "mm.....", "mm.....", ".mm....", "..mmm.."] },
  cloud: { palette: { c: "#b8c4d0", d: "#6fb7c9" }, rows: ["..cc...", ".cccc..", "ccccccc", "ccccccc", "..d.d..", ".d.d..."] },
} satisfies Record<string, Sprite>;
export type BubbleKind = keyof typeof BUBBLES;
