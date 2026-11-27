import { petFrames } from "./accessories";
import type { Pet } from "./petLogic";
import type { Pose, Sprite } from "./sprites";

const EYE = "ehv";

/** Body colour behind closed eyes: the most common colour that isn't outline or eye. */
function skinOf(sprite: Sprite) {
  const counts = new Map<string, number>();
  for (const row of sprite.rows) for (const ch of row) if (ch !== "." && ch !== "o" && !EYE.includes(ch)) counts.set(ch, (counts.get(ch) ?? 0) + 1);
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
      if (eyesClosed && EYE.includes(ch)) {
        const below = sprite.rows[y + 1]?.[x] ?? ".";
        key = EYE.includes(below) ? skin : "e";
      }
      return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={sprite.palette[key] ?? sprite.palette.o} />;
    }),
  );
  return (
    <svg viewBox={`0 0 ${width} ${sprite.rows.length}`} className={className} shapeRendering="crispEdges" aria-hidden="true">
      {rects}
    </svg>
  );
}

/**
 * The pet in a pose: idle bobs and blinks, walk steps between two frames, sit blinks, sleep has its
 * eyes closed, eat and happy are still (the caller animates the hop). All CSS, so it stops under
 * reduced motion.
 */
export default function PetSprite({ pet, pose }: { pet: Pet; pose: Pose }) {
  const frames = petFrames(pet, pose);
  const [stand] = frames;
  if (pose === "walk" && frames[1]) {
    return (
      <div className="relative w-full" data-pose={pose}>
        <PixelArt sprite={stand!} className="pet-frame-a block w-full" />
        <PixelArt sprite={frames[1]} className="pet-frame-b absolute inset-0 block w-full" />
      </div>
    );
  }
  const blinks = pose === "idle" || pose === "sit";
  return (
    <div className={`relative w-full ${pose === "idle" ? "pet-bob" : ""}`} data-pose={pose}>
      <PixelArt sprite={stand!} eyesClosed={pose === "sleep"} className="block w-full" />
      {blinks && <PixelArt sprite={stand!} eyesClosed className="pet-blink absolute inset-0 block w-full" />}
    </div>
  );
}
