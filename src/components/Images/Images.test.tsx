import "fake-indexeddb/auto";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listImages, removeImage } from "./imageStore";
import Images from "./Images";

const png = (name: string) => new File([new Uint8Array(10)], name, { type: "image/png" });

describe("<Images />", () => {
  beforeEach(async () => {
    for (const img of await listImages()) await removeImage(img.id);
    let n = 0;
    vi.spyOn(URL, "createObjectURL").mockImplementation(() => `blob:test/${++n}`);
    vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  });

  it("starts with the Figma poster, which can't be removed", () => {
    render(<Images />);
    expect(screen.getByRole("img", { name: "It is all a part of the process" })).toBeInTheDocument();
    expect(screen.getByLabelText("Image position")).toHaveTextContent("1/1");
    expect(screen.getByLabelText("Remove image")).toBeDisabled();
  });

  it("adds your images, browses and removes them", async () => {
    render(<Images />);
    await userEvent.upload(screen.getByLabelText("Image files"), [png("cat.png"), png("dog.png")]);

    expect(await screen.findByRole("img", { name: "dog.png" })).toBeInTheDocument();
    expect(screen.getByLabelText("Image position")).toHaveTextContent("3/3");

    await userEvent.click(screen.getByLabelText("Previous image"));
    expect(screen.getByRole("img", { name: "cat.png" })).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText("Remove image"));
    expect(await screen.findByLabelText("Image position")).toHaveTextContent("1/2");
    expect((await listImages()).map((i) => i.name)).toEqual(["dog.png"]);
  });

  it("remembers images across reloads", async () => {
    const { unmount } = render(<Images />);
    await userEvent.upload(screen.getByLabelText("Image files"), png("saved.png"));
    await screen.findByRole("img", { name: "saved.png" });
    unmount();
    render(<Images />);
    expect(await screen.findByText("1/2")).toBeInTheDocument();
  });

  it("keeps good files when one is rejected", async () => {
    render(<Images />, {});
    const big = new File([new Uint8Array(11 * 1024 * 1024)], "huge.png", { type: "image/png" });
    await userEvent.upload(screen.getByLabelText("Image files"), [png("ok.png"), big]);
    expect(await screen.findByRole("alert")).toHaveTextContent("huge.png: Images must be under 10 MB");
    expect(screen.getByRole("img", { name: "ok.png" })).toBeInTheDocument();
  });
});
