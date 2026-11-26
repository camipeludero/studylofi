import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import poster from "@/assets/images/process-poster.png";
import CustomIcon from "../Basic/CustomIcon";
import { WindowFooter } from "../Basic/Window";
import { addImage, listImages, removeImage, type StoredImage } from "./imageStore";

const BTN = "win-btn inline-flex size-[22px] shrink-0 items-center justify-center rounded-[3px] border-2 border-border bg-surface p-0.5 disabled:opacity-40";
const DEFAULT = { id: "default", name: "It is all a part of the process", src: poster };

/** image.jpg: the Figma affirmation poster plus your own images (stored locally). */
export default function Images() {
  const [stored, setStored] = useState<StoredImage[]>([]);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    listImages()
      .then(setStored)
      .catch(() => setError("Couldn't load your images"));
  }, []);

  // object URLs for stored blobs, revoked when the list changes
  const custom = useMemo(() => stored.map((img) => ({ id: img.id, name: img.name, src: URL.createObjectURL(img.blob) })), [stored]);
  useEffect(() => () => custom.forEach((c) => URL.revokeObjectURL(c.src)), [custom]);

  const images = [DEFAULT, ...custom];
  const current = images[Math.min(index, images.length - 1)]!;
  const step = (delta: number) => setIndex((i) => (i + delta + images.length) % images.length);

  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = "";
    setError(null);
    // one by one so a rejected file doesn't hide the ones already saved
    const added: StoredImage[] = [];
    for (const file of files) {
      try {
        added.push(await addImage(file));
      } catch (err) {
        setError(err instanceof Error ? `${file.name}: ${err.message}` : "Couldn't add that image");
      }
    }
    if (added.length === 0) return;
    setStored((s) => [...s, ...added]);
    setIndex(images.length + added.length - 1); // jump to the last added
  };

  const onRemove = async () => {
    if (current.id === DEFAULT.id) return;
    await removeImage(current.id);
    setStored((s) => s.filter((img) => img.id !== current.id));
    setIndex((i) => Math.max(0, i - 1));
  };

  return (
    <>
      <div className="flex min-h-0 flex-auto items-center justify-center bg-surface p-3">
        <img src={current.src} alt={current.name} className="max-h-full min-h-0 max-w-full object-contain" />
      </div>
      {error && (
        <p role="alert" className="px-3 pb-2 text-xs text-ink">
          {error}
        </p>
      )}
      <WindowFooter>
        <span aria-label="Image position">
          {index + 1}/{images.length}
        </span>
        <div className="ml-auto flex gap-[2px]">
          <button type="button" className={BTN} aria-label="Previous image" disabled={images.length < 2} onClick={() => step(-1)}>
            <CustomIcon name="prev" color="var(--color-border)" className="size-4" />
          </button>
          <button type="button" className={BTN} aria-label="Next image" disabled={images.length < 2} onClick={() => step(1)}>
            <CustomIcon name="next" color="var(--color-border)" className="size-4" />
          </button>
          <button type="button" className={BTN} aria-label="Add images" onClick={() => fileInput.current?.click()}>
            <CustomIcon name="plus" color="var(--color-border)" className="size-4" />
          </button>
          <button type="button" className={BTN} aria-label="Remove image" disabled={current.id === DEFAULT.id} onClick={onRemove}>
            <CustomIcon name="trash" color="var(--color-border)" className="size-4" />
          </button>
        </div>
        <input ref={fileInput} type="file" accept="image/*" multiple hidden aria-label="Image files" onChange={onFiles} />
      </WindowFooter>
    </>
  );
}
