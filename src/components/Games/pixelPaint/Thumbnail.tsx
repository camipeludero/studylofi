import { memo } from "react";
import { sanitize } from "./paint";
import type { Pattern } from "./patterns";

/** Tiny preview: painted cells in full colour, the rest faded. `saved` is the stored progress, as is. */
export default memo(function Thumbnail({ pattern, saved }: { pattern: Pattern; saved: unknown }) {
  const done = new Set(sanitize(pattern, saved));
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
            fill={pattern.palette[code - 1]}
            fillOpacity={done.has(i) ? 1 : 0.3}
          />
        ),
      )}
    </svg>
  );
});
