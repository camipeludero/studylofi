import { useEffect, useMemo, useState } from "react";
import poster from "@/assets/images/process-poster.png";
import { listImages, type StoredImage } from "./imageStore";

export const DEFAULT_IMAGE = { id: "default", name: "It is all a part of the process", src: poster };

/** The poster plus your own images (stored locally), as displayable URLs. */
export function useImages() {
  const [stored, setStored] = useState<StoredImage[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listImages()
      .then(setStored)
      .catch(() => setError("Couldn't load your images"));
  }, []);

  // object URLs for stored blobs, revoked when the list changes
  const custom = useMemo(() => stored.map((img) => ({ id: img.id, name: img.name, src: URL.createObjectURL(img.blob) })), [stored]);
  useEffect(() => () => custom.forEach((c) => URL.revokeObjectURL(c.src)), [custom]);

  return { images: [DEFAULT_IMAGE, ...custom], setStored, error, setError };
}
