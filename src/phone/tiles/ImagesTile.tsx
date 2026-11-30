import { useState } from "react";
import { useImages } from "@/components/Images/useImages";
import type { TileSize } from "../homeLayout";
import Tile from "./Tile";

const BTN = "bevel-btn flex size-6 items-center justify-center rounded-[3px] border-2 border-border bg-surface text-[0.6rem] text-ink";

/** Your pictures, framed like a little window; ◀ ▶ flip through them. */
const HEIGHT: Record<TileSize, string> = { small: "h-36", wide: "h-44", big: "h-80" };

export default function ImagesTile({ size, onOpen }: { size: TileSize; onOpen: () => void }) {
  const { images } = useImages();
  const [index, setIndex] = useState(0);
  const current = images[index % images.length]!;
  const step = (d: number) => setIndex((i) => (i + d + images.length) % images.length);
  return (
    <Tile label="images" windowTitle="image.jpg" onOpen={onOpen} className={`p-1.5 ${HEIGHT[size]}`}>
      <img src={current.src} alt={current.name} className="min-h-0 flex-1 border-2 border-border bg-highlight object-cover" />
      {images.length > 1 && (
        <div className="mt-1 flex justify-end gap-1">
          <button type="button" aria-label="Previous image" onClick={() => step(-1)} className={BTN}>
            ◀
          </button>
          <button type="button" aria-label="Next image" onClick={() => step(1)} className={BTN}>
            ▶
          </button>
        </div>
      )}
    </Tile>
  );
}
