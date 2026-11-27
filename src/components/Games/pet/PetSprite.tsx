import type { Sprite } from "./sprites";

/** Body colour behind closed eyes: the most common colour that isn't outline or eye. */
function skinOf(sprite: Sprite) {
  const counts = new Map<string, number>();
  for (const row of sprite.rows) for (const ch of row) if (!".oeh".includes(ch)) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "o";
}

/**
 * Pixel art as SVG rects. With `eyesClosed`, an eye becomes a line along its bottom row
 * (used for blinking and sleeping).
 */
export function PixelArt({ sprite, eyesClosed = false, className = "" }: { sprite: Sprite; eyesClosed?: boolean; className?: string }) {
  const width = Math.max(...sprite.rows.map((r) => r.length));
  const skin = eyesClosed ? skinOf(sprite) : "";
  const rects = sprite.rows.flatMap((row, y) =>
    [...row].map((ch, x) => {
      if (ch === ".") return null;
      let key = ch;
      if (eyesClosed && (ch === "e" || ch === "h")) {
        const below = sprite.rows[y + 1]?.[x];
        key = ch === "e" && below !== "e" && below !== "h" ? "e" : skin;
      }
      return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={sprite.palette[key]} />;
    }),
  );
  return (
    <svg viewBox={`0 0 ${width} ${sprite.rows.length}`} className={className} shapeRendering="crispEdges" aria-hidden="true">
      {rects}
    </svg>
  );
}

/** The pet: bobs while awake and blinks now and then (CSS, so it stops under reduced motion). */
export default function PetSprite({ sprite, asleep, walking = false }: { sprite: Sprite; asleep: boolean; walking?: boolean }) {
  return (
    <div className={`relative w-full ${asleep ? "" : walking ? "pet-walk" : "pet-bob"}`}>
      <PixelArt sprite={sprite} eyesClosed={asleep} className="block w-full" />
      {!asleep && <PixelArt sprite={sprite} eyesClosed className="pet-blink absolute inset-0 block w-full" />}
    </div>
  );
}
