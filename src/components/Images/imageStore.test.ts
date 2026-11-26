import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { addImage, listImages, MAX_BYTES, removeImage } from "./imageStore";

const png = (name: string, size = 10) => new File([new Uint8Array(size)], name, { type: "image/png" });

describe("imageStore", () => {
  beforeEach(async () => {
    for (const img of await listImages()) await removeImage(img.id);
  });

  it("adds, lists in insertion order and removes", async () => {
    const a = await addImage(png("a.png"));
    await new Promise((r) => setTimeout(r, 2));
    await addImage(png("b.png"));
    expect((await listImages()).map((i) => i.name)).toEqual(["a.png", "b.png"]);

    await removeImage(a.id);
    expect((await listImages()).map((i) => i.name)).toEqual(["b.png"]);
  });

  it("rejects non-images and huge files", async () => {
    await expect(addImage(new File(["x"], "notes.txt", { type: "text/plain" }))).rejects.toThrow("isn't an image");
    await expect(addImage(png("big.png", MAX_BYTES + 1))).rejects.toThrow("under 10 MB");
    expect(await listImages()).toEqual([]);
  });
});
