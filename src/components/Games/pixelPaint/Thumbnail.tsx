import type { Painted } from "./paint";
import type { Pattern } from "./patterns";

/** Tiny preview: painted cells in colour, the rest as a faint silhouette. */
export default function Thumbnail({ pattern, painted }: { pattern: Pattern; painted: Painted }) {
  const done = new Set(painted);
  return (
    <svg viewBox={`0 0 ${pattern.width} ${pattern.height}`} className="size-full" shapeRendering="crispEdges" aria-hidden="true">
      {pattern.grid.map((code, i) =>
        code === 0 ? null : (
          <rect
            key={i}
            x={i % pattern.width}
            y={Math.floor(i / pattern.width)}
            width={1}
            height={1}
            fill={done.has(i) ? pattern.palette[code - 1] : "currentColor"}
            fillOpacity={done.has(i) ? 1 : 0.18}
          />
        ),
      )}
    </svg>
  );
}
